'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { BUSINESS_CATEGORIES, GCC_COUNTRIES } from '@/lib/utils'
import { useLocale } from '@/components/locale-provider'

export default function RegisterPage() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()
  const supabase = createClient()
  const { t } = useLocale()

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const form = new FormData(e.currentTarget)
    const email = form.get('email') as string
    const password = form.get('password') as string
    const full_name = form.get('full_name') as string
    const phone = form.get('phone') as string

    if (password.length < 8) {
      setError('Password must be at least 8 characters')
      setLoading(false)
      return
    }

    const { error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name, phone },
      },
    })

    if (signUpError) {
      setError(signUpError.message)
      setLoading(false)
      return
    }

    router.push('/onboarding')
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{t('auth.register')}</h1>
      <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
        {t('auth.register_desc')}
      </p>

      {error && (
        <div className="mt-4 rounded-lg bg-red-50 dark:bg-red-900/20 p-3 text-sm text-red-700 dark:text-red-400">{error}</div>
      )}

      <form onSubmit={handleSubmit} className="mt-8 space-y-4">
        <Input id="full_name" name="full_name" label={t('auth.full_name')} placeholder="Ahmed Al-Rashdi" required />
        <Input id="email" name="email" type="email" label={t('auth.email')} placeholder="ahmed@example.com" required />
        <Input id="phone" name="phone" type="tel" label={t('common.phone')} placeholder="+968 9XXX XXXX" required />
        <Input id="password" name="password" type="password" label={t('auth.password')} placeholder="••••••••" required minLength={8} />

        <Button type="submit" className="w-full" size="lg" loading={loading}>
          {t('auth.register')}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-gray-600 dark:text-gray-400">
        {t('auth.has_account')}{' '}
        <Link href="/login" className="font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300">{t('auth.sign_in')}</Link>
      </p>
    </div>
  )
}
