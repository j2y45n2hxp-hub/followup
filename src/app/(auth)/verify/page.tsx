import Link from 'next/link'
import { Mail } from 'lucide-react'

export default function VerifyPage() {
  return (
    <div className="text-center">
      <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-blue-100">
        <Mail className="h-8 w-8 text-blue-600" />
      </div>
      <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Check your email</h1>
      <p className="mt-3 text-gray-600 dark:text-gray-400">
        We sent you a verification link. Please check your inbox and click the link to verify your account.
      </p>
      <p className="mt-6 text-sm text-gray-500 dark:text-gray-400">
        Didn&apos;t receive the email? Check your spam folder or{' '}
        <Link href="/register" className="font-medium text-blue-600 hover:text-blue-500">
          try again
        </Link>
      </p>
      <Link
        href="/login"
        className="mt-8 inline-block text-sm font-medium text-blue-600 hover:text-blue-500"
      >
        Back to login
      </Link>
    </div>
  )
}
