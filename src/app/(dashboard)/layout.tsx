'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { BusinessProvider } from '@/components/providers'
import { QuickActions } from '@/components/quick-actions'
import { SearchCommand, SearchTrigger } from '@/components/search-command'
import { useTheme } from '@/components/theme-provider'
import { useLocale } from '@/components/locale-provider'
import {
  Bell, LayoutDashboard, Users, FileText, Clock, Kanban,
  BarChart3, Settings, LogOut, Menu, X, CreditCard, UserPlus, MessageSquare, Sun, Moon, Languages
} from 'lucide-react'
import { cn } from '@/lib/utils'

const NAV_ITEMS = [
  { href: '/dashboard', key: 'nav.dashboard', icon: LayoutDashboard },
  { href: '/customers', key: 'nav.customers', icon: Users },
  { href: '/quotations', key: 'nav.quotations', icon: FileText },
  { href: '/follow-ups', key: 'nav.follow_ups', icon: Clock },
  { href: '/pipeline', key: 'nav.pipeline', icon: Kanban },
  { href: '/analytics', key: 'nav.analytics', icon: BarChart3 },
  { href: '/templates', key: 'nav.templates', icon: MessageSquare },
  { href: '/team', key: 'nav.team', icon: UserPlus },
  { href: '/billing', key: 'nav.billing', icon: CreditCard },
  { href: '/settings', key: 'nav.settings', icon: Settings },
]

function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()
  const { theme, toggle } = useTheme()
  const { t, locale, setLocale } = useLocale()

  async function handleLogout() {
    await supabase.auth.signOut()
    router.push('/')
    router.refresh()
  }

  const btnClass = "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-gray-200"

  return (
    <>
      {open && <div className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={onClose} />}
      <aside className={cn(
        'fixed inset-y-0 z-50 flex w-64 flex-col border-gray-200 bg-white transition-transform duration-200 lg:static lg:translate-x-0 dark:border-gray-700 dark:bg-gray-900',
        locale === 'ar' ? 'right-0 border-l rtl:translate-x-full ltr:-translate-x-full' : 'left-0 border-r',
        open ? '!translate-x-0' : locale === 'ar' ? 'translate-x-full' : '-translate-x-full'
      )}>
        <div className="flex h-16 items-center justify-between border-b border-gray-200 px-6 dark:border-gray-700">
          <Link href="/dashboard" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600">
              <Bell className="h-4 w-4 text-white" />
            </div>
            <span className="text-lg font-bold text-gray-900 dark:text-gray-100">FollowUp</span>
          </Link>
          <button className="lg:hidden" onClick={onClose}>
            <X className="h-5 w-5 text-gray-500 dark:text-gray-400" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4">
          <div className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const isActive = pathname === item.href
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onClose}
                  className={cn(
                    'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400'
                      : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-gray-200'
                  )}
                >
                  <item.icon className="h-5 w-5" />
                  {t(item.key)}
                </Link>
              )
            })}
          </div>
        </nav>

        <div className="border-t border-gray-200 p-3 dark:border-gray-700">
          <button onClick={toggle} className={btnClass}>
            {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            {theme === 'dark' ? t('nav.light_mode') : t('nav.dark_mode')}
          </button>
          <button onClick={() => setLocale(locale === 'en' ? 'ar' : 'en')} className={btnClass}>
            <Languages className="h-5 w-5" />
            {t('nav.language')}
          </button>
          <button onClick={handleLogout} className={btnClass}>
            <LogOut className="h-5 w-5" />
            {t('nav.logout')}
          </button>
        </div>
      </aside>
    </>
  )
}

function TopBar({ onMenuClick }: { onMenuClick: () => void }) {
  const [unreadCount, setUnreadCount] = useState(0)
  const supabase = createClient()

  useEffect(() => {
    async function fetchUnread() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const { count } = await supabase
        .from('notifications')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id)
        .eq('read', false)
      setUnreadCount(count || 0)
    }
    fetchUnread()
    const interval = setInterval(fetchUnread, 30000)
    return () => clearInterval(interval)
  }, [supabase])

  return (
    <header className="flex h-16 items-center justify-between border-b border-gray-200 bg-white px-4 sm:px-6 dark:border-gray-700 dark:bg-gray-900">
      <button className="lg:hidden" onClick={onMenuClick}>
        <Menu className="h-6 w-6 text-gray-600 dark:text-gray-400" />
      </button>
      <div className="flex-1 flex justify-center">
        <SearchTrigger />
      </div>
      <div className="flex items-center gap-4">
        <Link
          href="/notifications"
          className="relative rounded-lg p-2 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-gray-700 dark:hover:text-gray-200"
        >
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <span className="absolute -right-0.5 -top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </Link>
      </div>
    </header>
  )
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <BusinessProvider>
      <div className="flex h-screen bg-gray-50 dark:bg-slate-950">
        <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <div className="flex flex-1 flex-col overflow-hidden">
          <TopBar onMenuClick={() => setSidebarOpen(true)} />
          <main className="flex-1 overflow-y-auto p-6">{children}</main>
          <QuickActions />
          <SearchCommand />
        </div>
      </div>
    </BusinessProvider>
  )
}
