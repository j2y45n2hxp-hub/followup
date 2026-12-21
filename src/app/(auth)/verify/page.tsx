'use client'

import Link from 'next/link'
import { Mail } from 'lucide-react'
import { useLocale } from '@/components/locale-provider'

export default function VerifyPage() {
  const { t } = useLocale()

  return (
    <div className="text-center">
      <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-blue-100">
        <Mail className="h-8 w-8 text-blue-600" />
      </div>
      <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{t('auth.check_email')}</h1>
      <p className="mt-3 text-gray-600 dark:text-gray-400">
        {t('auth.verify_desc')}
      </p>
      <Link
        href="/login"
        className="mt-8 inline-block text-sm font-medium text-blue-600 hover:text-blue-500"
      >
        {t('auth.sign_in')}
      </Link>
    </div>
  )
}
