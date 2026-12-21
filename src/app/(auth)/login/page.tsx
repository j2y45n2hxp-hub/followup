'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useLocale } from '@/components/locale-provider'

export default function LoginPage() {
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

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (signInError) {
      setError(signInError.message)
      setLoading(false)
      return
    }

    router.push('/dashboard')
    router.refresh()
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{t('auth.welcome')}</h1>
      <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
        {t('auth.login_desc')}
      </p>

      {error && (
        <div className="mt-4 rounded-lg bg-red-50 dark:bg-red-900/20 p-3 text-sm text-red-700 dark:text-red-400">{error}</div>
      )}

      <form onSubmit={handleSubmit} className="mt-8 space-y-4">
        <Input id="email" name="email" type="email" label={t('auth.email')} placeholder="ahmed@example.com" required />
        <Input id="password" name="password" type="password" label={t('auth.password')} placeholder="••••••••" required />

        <div className="flex justify-end">
          <Link href="/reset-password" className="text-sm font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300">
            {t('auth.forgot_password')}
          </Link>
        </div>

        <Button type="submit" className="w-full" size="lg" loading={loading}>
          {t('auth.sign_in')}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-gray-600 dark:text-gray-400">
        {t('auth.no_account')}{' '}
        <Link href="/register" className="font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300">{t('auth.sign_up')}</Link>
      </p>
    </div>
  )
}
