import { Resend } from 'resend'

const resend = process.env.RESEND_API_KEY
  ? new Resend(process.env.RESEND_API_KEY)
  : null

export interface SendEmailOptions {
  to: string
  toName?: string
  subject: string
  html: string
  text?: string
}

export async function sendEmail(opts: SendEmailOptions): Promise<{ success: boolean; error?: string }> {
  if (!resend) {
    console.log('[Email] No RESEND_API_KEY set — email not sent:', opts.subject)
    return { success: false, error: 'Email provider not configured' }
  }

  try {
    const { error } = await resend.emails.send({
      from: process.env.EMAIL_FROM || 'FollowUp <noreply@followup.om>',
      to: opts.toName ? `${opts.toName} <${opts.to}>` : opts.to,
      subject: opts.subject,
      html: opts.html,
      text: opts.text,
    })

    if (error) {
      return { success: false, error: error.message }
    }

    return { success: true }
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : 'Unknown error' }
  }
}
