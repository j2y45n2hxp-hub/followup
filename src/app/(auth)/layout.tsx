import Link from 'next/link'
import { Bell } from 'lucide-react'

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen">
      <div className="hidden lg:flex lg:w-1/2 lg:flex-col lg:justify-between bg-gray-900 p-12">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600">
            <Bell className="h-4 w-4 text-white" />
          </div>
          <span className="text-xl font-bold text-white">FollowUp</span>
        </Link>
        <div>
          <h2 className="text-3xl font-bold text-white">
            Never lose a customer because you forgot to follow up.
          </h2>
          <p className="mt-4 text-lg text-gray-400 dark:text-gray-500">
            Join hundreds of service businesses that use FollowUp to close more deals and grow their revenue.
          </p>
        </div>
        <p className="text-sm text-gray-500 dark:text-gray-400">&copy; 2026 FollowUp</p>
      </div>
      <div className="flex flex-1 flex-col items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <Link href="/" className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600">
                <Bell className="h-4 w-4 text-white" />
              </div>
              <span className="text-xl font-bold text-gray-900 dark:text-gray-100">FollowUp</span>
            </Link>
          </div>
          {children}
        </div>
      </div>
    </div>
  )
}
