import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { sendEmail } from '@/lib/email'

export async function POST(request: Request) {
  const authHeader = request.headers.get('authorization')
  const cronSecret = process.env.CRON_SECRET

  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )

  const { data: emails, error: fetchError } = await supabase
    .from('email_queue')
    .select('*')
    .eq('status', 'queued')
    .lt('attempts', 3)
    .order('created_at', { ascending: true })
    .limit(10)

  if (fetchError) {
    return NextResponse.json({ error: fetchError.message }, { status: 500 })
  }

  if (!emails || emails.length === 0) {
    return NextResponse.json({ processed: 0 })
  }

  let sent = 0
  let failed = 0

  for (const email of emails) {
    await supabase
      .from('email_queue')
      .update({ status: 'sending', attempts: email.attempts + 1, updated_at: new Date().toISOString() })
      .eq('id', email.id)

    const result = await sendEmail({
      to: email.to_email,
      toName: email.to_name,
      subject: email.subject,
      html: email.body_html,
      text: email.body_text,
    })

    if (result.success) {
      await supabase
        .from('email_queue')
        .update({ status: 'sent', sent_at: new Date().toISOString(), updated_at: new Date().toISOString() })
        .eq('id', email.id)
      sent++
    } else {
      await supabase
        .from('email_queue')
        .update({
          status: email.attempts + 1 >= 3 ? 'failed' : 'queued',
          last_error: result.error,
          updated_at: new Date().toISOString(),
        })
        .eq('id', email.id)
      failed++
    }
  }

  return NextResponse.json({ processed: emails.length, sent, failed })
}
