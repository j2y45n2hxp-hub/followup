'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { useBusiness } from '@/hooks/use-business'
import { Card, StatCard } from '@/components/ui/card'
import { StatusBadge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { formatCurrency, formatDate, getRelativeTime, getWhatsAppUrl } from '@/lib/utils'
import { useLocale } from '@/components/locale-provider'
import {
  Users, FileText, Clock, TrendingUp, AlertTriangle,
  CheckCircle2, DollarSign, Phone, Plus, ArrowRight, MessageSquare
} from 'lucide-react'

interface DashboardStats {
  totalCustomers: number
  newEnquiries: number
  pendingQuotations: number
  followUpsDueToday: number
  overdueFollowUps: number
  convertedCustomers: number
  potentialRevenue: number
  recoveredRevenue: number
}

interface RecentCustomer {
  id: string; name: string; service_requested: string | null; status: string; created_at: string; phone: string | null
}

interface DueFollowUp {
  id: string; description: string | null; due_date: string; category: string; status: string
  customer: { id: string; name: string; phone: string | null } | null
}

interface Activity {
  id: string; action: string; description: string | null; created_at: string
}

export default function DashboardPage() {
  const { business } = useBusiness()
  const [stats, setStats] = useState<DashboardStats>({
    totalCustomers: 0, newEnquiries: 0, pendingQuotations: 0,
    followUpsDueToday: 0, overdueFollowUps: 0, convertedCustomers: 0,
    potentialRevenue: 0, recoveredRevenue: 0,
  })
  const [recentCustomers, setRecentCustomers] = useState<RecentCustomer[]>([])
  const [dueFollowUps, setDueFollowUps] = useState<DueFollowUp[]>([])
  const [activities, setActivities] = useState<Activity[]>([])
  const supabase = createClient()
  const { t } = useLocale()

  useEffect(() => {
    if (!business) return
    const today = new Date().toISOString().split('T')[0]

    async function load() {
      const [
        { count: totalCustomers },
        { count: newEnquiries },
        { count: pendingQuotations },
        { count: followUpsDueToday },
        { count: overdueFollowUps },
        { count: convertedCustomers },
        { data: pendingQuotes },
        { data: wonQuotes },
        { data: recent },
        { data: followUps },
        { data: recentActivities },
      ] = await Promise.all([
        supabase.from('customers').select('*', { count: 'exact', head: true }).eq('business_id', business.id),
        supabase.from('customers').select('*', { count: 'exact', head: true }).eq('business_id', business.id).eq('status', 'new'),
        supabase.from('quotations').select('*', { count: 'exact', head: true }).eq('business_id', business.id).in('status', ['draft', 'sent']),
        supabase.from('follow_ups').select('*', { count: 'exact', head: true }).eq('business_id', business.id).eq('status', 'pending').eq('due_date', today),
        supabase.from('follow_ups').select('*', { count: 'exact', head: true }).eq('business_id', business.id).eq('status', 'pending').lt('due_date', today),
        supabase.from('customers').select('*', { count: 'exact', head: true }).eq('business_id', business.id).eq('status', 'won'),
        supabase.from('quotations').select('amount').eq('business_id', business.id).in('status', ['draft', 'sent']),
        supabase.from('quotations').select('amount').eq('business_id', business.id).eq('status', 'accepted'),
        supabase.from('customers').select('id, name, service_requested, status, created_at, phone').eq('business_id', business.id).order('created_at', { ascending: false }).limit(5),
        supabase.from('follow_ups').select('id, description, due_date, category, status, customer:customers(id, name, phone)').eq('business_id', business.id).eq('status', 'pending').lte('due_date', today).order('due_date', { ascending: true }).limit(10),
        supabase.from('activities').select('id, action, description, created_at').eq('business_id', business.id).order('created_at', { ascending: false }).limit(8),
      ])

      setStats({
        totalCustomers: totalCustomers || 0,
        newEnquiries: newEnquiries || 0,
        pendingQuotations: pendingQuotations || 0,
        followUpsDueToday: followUpsDueToday || 0,
        overdueFollowUps: overdueFollowUps || 0,
        convertedCustomers: convertedCustomers || 0,
        potentialRevenue: pendingQuotes?.reduce((sum, q) => sum + Number(q.amount), 0) || 0,
        recoveredRevenue: wonQuotes?.reduce((sum, q) => sum + Number(q.amount), 0) || 0,
      })
      setRecentCustomers((recent || []) as RecentCustomer[])
      setDueFollowUps((followUps || []) as unknown as DueFollowUp[])
      setActivities((recentActivities || []) as Activity[])
    }

    load()
  }, [business, supabase])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{t('dashboard.title')}</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">{business.name} — {t('dashboard.overview')}</p>
        </div>
        <div className="flex gap-3">
          <Link href="/customers">
            <Button variant="outline" size="sm"><Plus className="h-4 w-4" /> {t('dashboard.add_customer')}</Button>
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title={t('dashboard.total_customers')} value={stats.totalCustomers} icon={<Users className="h-5 w-5" />} color="blue" />
        <StatCard title={t('dashboard.pending_quotations')} value={stats.pendingQuotations} icon={<FileText className="h-5 w-5" />} color="amber" />
        <StatCard
          title={t('dashboard.follow_ups_due')}
          value={stats.followUpsDueToday + stats.overdueFollowUps}
          icon={<Clock className="h-5 w-5" />}
          color={stats.overdueFollowUps > 0 ? 'red' : 'amber'}
        />
        <StatCard title={t('dashboard.revenue_won')} value={formatCurrency(stats.recoveredRevenue, business.currency)} icon={<TrendingUp className="h-5 w-5" />} color="green" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{t('dashboard.follow_ups_due_title')}</h3>
            <Link href="/follow-ups" className="text-sm font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 flex items-center gap-1">
              {t('common.view_all')} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          {dueFollowUps.length === 0 ? (
            <div className="py-8 text-center text-sm text-gray-500 dark:text-gray-400">
              <CheckCircle2 className="mx-auto mb-2 h-8 w-8 text-green-400" />
              {t('dashboard.no_follow_ups')}
            </div>
          ) : (
            <div className="space-y-3">
              {dueFollowUps.map((fu) => (
                <div key={fu.id} className="flex items-center justify-between rounded-lg border border-gray-100 p-3">
                  <div className="flex items-center gap-3">
                    <div className={`h-2 w-2 rounded-full ${new Date(fu.due_date) < new Date() ? 'bg-red-500' : 'bg-amber-500'}`} />
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{fu.customer?.name || t('common.unknown')}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">{fu.description || fu.category.replace('_', ' ')}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-400 dark:text-gray-500">{getRelativeTime(fu.due_date)}</span>
                    {fu.customer?.phone && (
                      <a
                        href={getWhatsAppUrl(fu.customer.phone)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-lg bg-green-50 dark:bg-green-900/20 p-1.5 text-green-600 hover:bg-green-100 dark:hover:bg-green-900/30"
                      >
                        <MessageSquare className="h-4 w-4" />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{t('dashboard.recent_customers')}</h3>
            <Link href="/customers" className="text-sm font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 flex items-center gap-1">
              {t('common.view_all')} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          {recentCustomers.length === 0 ? (
            <div className="py-8 text-center text-sm text-gray-500 dark:text-gray-400">
              <Users className="mx-auto mb-2 h-8 w-8 text-gray-300 dark:text-gray-600" />
              {t('dashboard.no_customers')}
            </div>
          ) : (
            <div className="space-y-3">
              {recentCustomers.map((c) => (
                <Link key={c.id} href={`/customers/${c.id}`} className="flex items-center justify-between rounded-lg border border-gray-100 p-3 hover:bg-gray-50 dark:bg-gray-800/50">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 text-xs font-medium text-gray-600 dark:text-gray-400">
                      {c.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{c.name}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">{c.service_requested || t('common.no_service')}</p>
                    </div>
                  </div>
                  <StatusBadge status={c.status} />
                </Link>
              ))}
            </div>
          )}
        </Card>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="bg-blue-50 dark:bg-blue-900/20 border-blue-100 dark:border-blue-900/30">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-100 dark:bg-blue-900/30 p-2 text-blue-600"><Users className="h-5 w-5" /></div>
            <div>
              <p className="text-sm text-blue-700 dark:text-blue-400">{t('dashboard.new_enquiries')}</p>
              <p className="text-2xl font-bold text-blue-900 dark:text-blue-200">{stats.newEnquiries}</p>
            </div>
          </div>
        </Card>
        <Card className="bg-green-50 dark:bg-green-900/20 border-green-100 dark:border-green-900/30">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-green-100 dark:bg-green-900/30 p-2 text-green-600"><CheckCircle2 className="h-5 w-5" /></div>
            <div>
              <p className="text-sm text-green-700 dark:text-green-400">{t('dashboard.converted')}</p>
              <p className="text-2xl font-bold text-green-900 dark:text-green-200">{stats.convertedCustomers}</p>
            </div>
          </div>
        </Card>
        <Card className="bg-amber-50 dark:bg-amber-900/20 border-amber-100 dark:border-amber-900/30">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-amber-100 dark:bg-amber-900/30 p-2 text-amber-600"><DollarSign className="h-5 w-5" /></div>
            <div>
              <p className="text-sm text-amber-700 dark:text-amber-400">{t('dashboard.potential_revenue')}</p>
              <p className="text-2xl font-bold text-amber-900 dark:text-amber-200">{formatCurrency(stats.potentialRevenue, business.currency)}</p>
            </div>
          </div>
        </Card>
        <Card className="bg-red-50 dark:bg-red-900/20 border-red-100 dark:border-red-900/30">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-red-100 dark:bg-red-900/30 p-2 text-red-600"><AlertTriangle className="h-5 w-5" /></div>
            <div>
              <p className="text-sm text-red-700 dark:text-red-400">{t('dashboard.overdue')}</p>
              <p className="text-2xl font-bold text-red-900 dark:text-red-200">{stats.overdueFollowUps}</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Activity Timeline */}
      {activities.length > 0 && (
        <Card>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">{t('dashboard.recent_activity')}</h3>
          <div className="relative">
            <div className="absolute left-3 top-0 bottom-0 w-px bg-gray-200 dark:bg-gray-700" />
            <div className="space-y-4">
              {activities.map((a) => {
                const actionIcons: Record<string, { icon: React.ReactNode; color: string }> = {
                  customer_created: { icon: <Users className="h-3.5 w-3.5" />, color: 'bg-blue-100 dark:bg-blue-900/30 text-blue-600' },
                  quotation_sent: { icon: <FileText className="h-3.5 w-3.5" />, color: 'bg-purple-100 dark:bg-purple-900/30 text-purple-600' },
                  quotation_accepted: { icon: <CheckCircle2 className="h-3.5 w-3.5" />, color: 'bg-green-100 dark:bg-green-900/30 text-green-600' },
                  follow_up_completed: { icon: <Clock className="h-3.5 w-3.5" />, color: 'bg-amber-100 dark:bg-amber-900/30 text-amber-600' },
                  customer_won: { icon: <TrendingUp className="h-3.5 w-3.5" />, color: 'bg-green-100 dark:bg-green-900/30 text-green-600' },
                  whatsapp_sent: { icon: <MessageSquare className="h-3.5 w-3.5" />, color: 'bg-green-100 dark:bg-green-900/30 text-green-600' },
                }
                const style = actionIcons[a.action] || { icon: <Clock className="h-3.5 w-3.5" />, color: 'bg-gray-100 text-gray-600 dark:text-gray-400' }
                return (
                  <div key={a.id} className="relative flex items-start gap-3 pl-1">
                    <div className={`z-10 flex h-6 w-6 items-center justify-center rounded-full ${style.color}`}>
                      {style.icon}
                    </div>
                    <div className="flex-1 min-w-0 pt-0.5">
                      <p className="text-sm text-gray-700 dark:text-gray-300">{a.description || a.action.replace(/_/g, ' ')}</p>
                      <p className="text-xs text-gray-400 dark:text-gray-500">{getRelativeTime(a.created_at)}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </Card>
      )}
    </div>
  )
}
