'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Bell, Loader2 } from 'lucide-react'

export default function AuthCallbackPage() {
  const [error, setError] = useState('')
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const hash = window.location.hash
    const code = params.get('code')

    if (code) {
      supabase.auth.exchangeCodeForSession(code).then(({ error: err }) => {
        if (err) {
          setError(err.message)
          setTimeout(() => router.push('/login?error=auth_error'), 2000)
        } else {
          router.push(params.get('next') ?? '/dashboard')
        }
      })
    } else if (hash) {
      // Handle hash-based auth (e.g., magic link, password reset)
      // Supabase client auto-detects hash tokens
      supabase.auth.getSession().then(({ data }) => {
        if (data.session) {
          router.push('/dashboard')
        } else {
          setError('Authentication failed')
          setTimeout(() => router.push('/login?error=auth_error'), 2000)
        }
      })
    } else {
      router.push('/login')
    }
  }, [router, supabase.auth])

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 dark:bg-gray-950">
      <div className="text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600">
          <Bell className="h-6 w-6 text-white" />
        </div>
        {error ? (
          <p className="text-red-600 dark:text-red-400">{error}</p>
        ) : (
          <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
            <Loader2 className="h-5 w-5 animate-spin" />
            <span>Authenticating...</span>
          </div>
        )}
      </div>
    </div>
  )
}
