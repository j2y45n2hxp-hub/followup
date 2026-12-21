'use client'

import { useEffect, useState, useCallback, useMemo } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import { getRelativeTime } from '@/lib/utils'
import type { Notification } from '@/types/database'
import { Bell, Clock, AlertTriangle, Users, FileText, CheckCircle2, Loader2 } from 'lucide-react'
import { useLocale } from '@/components/locale-provider'

export default function NotificationsPage() {
  const { t } = useLocale()
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = useMemo(() => createClient(), [])

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const { data } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(50)
      setNotifications((data || []) as Notification[])
    } finally {
      setLoading(false)
    }
  }, [supabase])

  useEffect(() => { load() }, [load])

  async function markRead(id: string) {
    await supabase.from('notifications').update({ read: true }).eq('id', id)
    load()
  }

  async function markAllRead() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    await supabase.from('notifications').update({ read: true }).eq('user_id', user.id).eq('read', false)
    load()
  }

  const icons: Record<string, React.ReactNode> = {
    follow_up_due: <Clock className="h-5 w-5 text-amber-500" />,
    follow_up_overdue: <AlertTriangle className="h-5 w-5 text-red-500" />,
    new_customer: <Users className="h-5 w-5 text-blue-500" />,
    quotation_expiring: <FileText className="h-5 w-5 text-amber-500" />,
    team_assignment: <Users className="h-5 w-5 text-purple-500" />,
  }

  const unread = notifications.filter(n => !n.read).length

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{t('notifications.title')}</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">{unread} unread</p>
        </div>
        {unread > 0 && (
          <Button variant="outline" size="sm" onClick={markAllRead}>{t('notifications.mark_all_read')}</Button>
        )}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
          <span className="ml-2 text-gray-500 dark:text-gray-400">Loading notifications...</span>
        </div>
      ) : notifications.length === 0 ? (
        <Card>
          <EmptyState
            icon={<Bell className="h-8 w-8" />}
            title={t('notifications.no_notifications')}
            description="You'll see follow-up reminders, customer updates, and team notifications here."
          />
        </Card>
      ) : (
        <div className="space-y-2">
          {notifications.map(n => (
            <Card
              key={n.id}
              className={`cursor-pointer transition-colors ${!n.read ? 'bg-blue-50/50 border-blue-100' : ''}`}
              padding={false}
            >
              <button className="flex w-full items-start gap-4 p-4 text-left" onClick={() => markRead(n.id)}>
                <div className="mt-0.5 shrink-0">{icons[n.type] || <Bell className="h-5 w-5 text-gray-400 dark:text-gray-500" />}</div>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm ${!n.read ? 'font-semibold text-gray-900 dark:text-gray-100' : 'text-gray-700 dark:text-gray-300'}`}>{n.title}</p>
                  <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">{n.message}</p>
                  <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">{getRelativeTime(n.created_at)}</p>
                </div>
                {!n.read && <div className="mt-2 h-2 w-2 shrink-0 rounded-full bg-blue-600" />}
              </button>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
