'use client'

import { useEffect, useState, useCallback, useMemo } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useBusiness } from '@/hooks/use-business'
import { Card, StatCard } from '@/components/ui/card'
import { formatCurrency } from '@/lib/utils'
import { BarChart3, TrendingUp, Users, Target, Clock, DollarSign, CheckCircle2, XCircle, Loader2 } from 'lucide-react'

export default function AnalyticsPage() {
  const { business } = useBusiness()
  const [period, setPeriod] = useState('30')
  const [loading, setLoading] = useState(true)
  const [metrics, setMetrics] = useState({
    totalCustomers: 0, newCustomers: 0, wonCustomers: 0, lostCustomers: 0,
    conversionRate: 0, totalQuotations: 0, acceptedQuotations: 0,
    totalRevenue: 0, avgQuotationValue: 0, avgConversionDays: 0,
    followUpsDone: 0, followUpsPending: 0, followUpRate: 0,
  })
  const [monthlyData, setMonthlyData] = useState<{ month: string; customers: number; revenue: number }[]>([])
  const supabase = useMemo(() => createClient(), [])

  const load = useCallback(async () => {
    setLoading(true)
    try {
    const since = new Date()
    since.setDate(since.getDate() - parseInt(period))
    const sinceStr = since.toISOString()

    const [
      { count: totalCustomers },
      { count: newCustomers },
      { count: wonCustomers },
      { count: lostCustomers },
      { count: totalQuotations },
      { count: acceptedQuotations },
      { data: acceptedQuotes },
      { count: followUpsDone },
      { count: followUpsPending },
      { data: allQuotes },
    ] = await Promise.all([
      supabase.from('customers').select('*', { count: 'exact', head: true }).eq('business_id', business.id),
      supabase.from('customers').select('*', { count: 'exact', head: true }).eq('business_id', business.id).gte('created_at', sinceStr),
      supabase.from('customers').select('*', { count: 'exact', head: true }).eq('business_id', business.id).eq('status', 'won'),
      supabase.from('customers').select('*', { count: 'exact', head: true }).eq('business_id', business.id).eq('status', 'lost'),
      supabase.from('quotations').select('*', { count: 'exact', head: true }).eq('business_id', business.id),
      supabase.from('quotations').select('*', { count: 'exact', head: true }).eq('business_id', business.id).eq('status', 'accepted'),
      supabase.from('quotations').select('amount').eq('business_id', business.id).eq('status', 'accepted'),
      supabase.from('follow_ups').select('*', { count: 'exact', head: true }).eq('business_id', business.id).eq('status', 'completed').gte('completed_at', sinceStr),
      supabase.from('follow_ups').select('*', { count: 'exact', head: true }).eq('business_id', business.id).eq('status', 'pending'),
      supabase.from('quotations').select('amount').eq('business_id', business.id),
    ])

    const totalRev = acceptedQuotes?.reduce((s, q) => s + Number(q.amount), 0) || 0
    const avgVal = allQuotes && allQuotes.length > 0 ? allQuotes.reduce((s, q) => s + Number(q.amount), 0) / allQuotes.length : 0
    const total = totalCustomers || 1
    const done = followUpsDone || 0
    const pending = followUpsPending || 0

    setMetrics({
      totalCustomers: totalCustomers || 0,
      newCustomers: newCustomers || 0,
      wonCustomers: wonCustomers || 0,
      lostCustomers: lostCustomers || 0,
      conversionRate: total > 0 ? Math.round(((wonCustomers || 0) / total) * 100) : 0,
      totalQuotations: totalQuotations || 0,
      acceptedQuotations: acceptedQuotations || 0,
      totalRevenue: totalRev,
      avgQuotationValue: Math.round(avgVal * 100) / 100,
      avgConversionDays: 0,
      followUpsDone: done,
      followUpsPending: pending,
      followUpRate: done + pending > 0 ? Math.round((done / (done + pending)) * 100) : 0,
    })
    } finally {
      setLoading(false)
    }
  }, [business.id, period, supabase])

  useEffect(() => { load() }, [load])

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
          <p className="text-sm text-gray-500">Track your business performance</p>
        </div>
        <div className="flex gap-2">
          {[
            { value: '7', label: '7 days' },
            { value: '30', label: '30 days' },
            { value: '90', label: '90 days' },
            { value: '365', label: 'This year' },
          ].map(p => (
            <button
              key={p.value}
              onClick={() => setPeriod(p.value)}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium ${
                period === p.value ? 'bg-blue-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {loading && (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
          <span className="ml-2 text-gray-500">Loading analytics...</span>
        </div>
      )}

      {!loading && <>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Revenue" value={formatCurrency(metrics.totalRevenue, business.currency)} icon={<DollarSign className="h-5 w-5" />} color="green" />
        <StatCard title="Conversion Rate" value={`${metrics.conversionRate}%`} icon={<Target className="h-5 w-5" />} color="blue" />
        <StatCard title="Avg Quotation Value" value={formatCurrency(metrics.avgQuotationValue, business.currency)} icon={<BarChart3 className="h-5 w-5" />} color="purple" />
        <StatCard title="Follow-up Rate" value={`${metrics.followUpRate}%`} icon={<Clock className="h-5 w-5" />} color="amber" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Customer Overview</h3>
          <div className="space-y-4">
            {[
              { label: 'Total Customers', value: metrics.totalCustomers, color: 'bg-blue-500' },
              { label: 'New (this period)', value: metrics.newCustomers, color: 'bg-green-500' },
              { label: 'Won', value: metrics.wonCustomers, color: 'bg-emerald-500' },
              { label: 'Lost', value: metrics.lostCustomers, color: 'bg-red-500' },
            ].map(item => (
              <div key={item.label} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`h-3 w-3 rounded-full ${item.color}`} />
                  <span className="text-sm text-gray-600">{item.label}</span>
                </div>
                <span className="text-sm font-semibold text-gray-900">{item.value}</span>
              </div>
            ))}
          </div>
          {metrics.totalCustomers > 0 && (
            <div className="mt-6 flex h-4 overflow-hidden rounded-full bg-gray-100">
              {metrics.wonCustomers > 0 && (
                <div className="bg-green-500" style={{ width: `${(metrics.wonCustomers / metrics.totalCustomers) * 100}%` }} />
              )}
              {metrics.lostCustomers > 0 && (
                <div className="bg-red-500" style={{ width: `${(metrics.lostCustomers / metrics.totalCustomers) * 100}%` }} />
              )}
              <div className="bg-blue-500 flex-1" />
            </div>
          )}
        </Card>

        <Card>
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Quotation Overview</h3>
          <div className="space-y-4">
            {[
              { label: 'Total Quotations', value: metrics.totalQuotations, icon: <BarChart3 className="h-4 w-4 text-blue-500" /> },
              { label: 'Accepted', value: metrics.acceptedQuotations, icon: <CheckCircle2 className="h-4 w-4 text-green-500" /> },
              { label: 'Revenue from Accepted', value: formatCurrency(metrics.totalRevenue, business.currency), icon: <TrendingUp className="h-4 w-4 text-green-500" /> },
            ].map(item => (
              <div key={item.label} className="flex items-center justify-between rounded-lg bg-gray-50 p-3">
                <div className="flex items-center gap-3">
                  {item.icon}
                  <span className="text-sm text-gray-600">{item.label}</span>
                </div>
                <span className="text-sm font-semibold text-gray-900">{item.value}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Follow-up Performance</h3>
          <div className="flex items-center justify-center">
            <div className="relative h-40 w-40">
              <svg className="h-full w-full -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="40" fill="none" stroke="#f3f4f6" strokeWidth="12" />
                <circle
                  cx="50" cy="50" r="40" fill="none" stroke="#2563eb" strokeWidth="12"
                  strokeDasharray={`${metrics.followUpRate * 2.51} 251`}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-bold text-gray-900">{metrics.followUpRate}%</span>
                <span className="text-xs text-gray-500">Completion</span>
              </div>
            </div>
          </div>
          <div className="mt-4 flex justify-center gap-6 text-sm">
            <div className="text-center">
              <p className="font-semibold text-gray-900">{metrics.followUpsDone}</p>
              <p className="text-gray-500">Completed</p>
            </div>
            <div className="text-center">
              <p className="font-semibold text-gray-900">{metrics.followUpsPending}</p>
              <p className="text-gray-500">Pending</p>
            </div>
          </div>
        </Card>

        <Card>
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Key Insights</h3>
          <div className="space-y-4">
            {metrics.conversionRate < 20 && (
              <div className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
                Your conversion rate is {metrics.conversionRate}%. Regular follow-ups can improve this by up to 35%.
              </div>
            )}
            {metrics.followUpRate < 50 && (
              <div className="rounded-lg bg-red-50 p-3 text-sm text-red-800">
                Only {metrics.followUpRate}% of follow-ups are being completed. Completing more follow-ups directly increases revenue.
              </div>
            )}
            {metrics.conversionRate >= 20 && metrics.followUpRate >= 50 && (
              <div className="rounded-lg bg-green-50 p-3 text-sm text-green-800">
                Good performance! Your conversion rate is {metrics.conversionRate}% and follow-up completion is at {metrics.followUpRate}%.
              </div>
            )}
          </div>
        </Card>
      </div>
      </>}
    </div>
  )
}
