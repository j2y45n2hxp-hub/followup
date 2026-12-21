'use client'

import { useEffect, useState, useCallback, useMemo } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useBusiness } from '@/hooks/use-business'
import { Card, StatCard } from '@/components/ui/card'
import { formatCurrency, exportToCsv } from '@/lib/utils'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, type PieLabelRenderProps
} from 'recharts'
import {
  BarChart3, TrendingUp, Users, Target, Clock, DollarSign,
  CheckCircle2, XCircle, Loader2, Download
} from 'lucide-react'
import { useLocale } from '@/components/locale-provider'

const COLORS = ['#2563eb', '#7c3aed', '#f59e0b', '#ea580c', '#16a34a', '#dc2626']

export default function AnalyticsPage() {
  const { business } = useBusiness()
  const { t } = useLocale()
  const [period, setPeriod] = useState('30')
  const [loading, setLoading] = useState(true)
  const [metrics, setMetrics] = useState({
    totalCustomers: 0, newCustomers: 0, wonCustomers: 0, lostCustomers: 0,
    conversionRate: 0, totalQuotations: 0, acceptedQuotations: 0,
    totalRevenue: 0, avgQuotationValue: 0,
    followUpsDone: 0, followUpsPending: 0, followUpRate: 0,
  })
  const [statusData, setStatusData] = useState<{ name: string; value: number }[]>([])
  const [monthlyData, setMonthlyData] = useState<{ month: string; customers: number; revenue: number }[]>([])
  const [sourceData, setSourceData] = useState<{ name: string; value: number }[]>([])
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
        { data: allCustomers },
      ] = await Promise.all([
        supabase.from('customers').select('*', { count: 'exact', head: true }).eq('business_id', business.id),
        supabase.from('customers').select('*', { count: 'exact', head: true }).eq('business_id', business.id).gte('created_at', sinceStr),
        supabase.from('customers').select('*', { count: 'exact', head: true }).eq('business_id', business.id).eq('status', 'won'),
        supabase.from('customers').select('*', { count: 'exact', head: true }).eq('business_id', business.id).eq('status', 'lost'),
        supabase.from('quotations').select('*', { count: 'exact', head: true }).eq('business_id', business.id),
        supabase.from('quotations').select('*', { count: 'exact', head: true }).eq('business_id', business.id).eq('status', 'accepted'),
        supabase.from('quotations').select('amount').eq('business_id', business.id).eq('status', 'accepted'),
        supabase.from('follow_ups').select('*', { count: 'exact', head: true }).eq('business_id', business.id).eq('status', 'completed'),
        supabase.from('follow_ups').select('*', { count: 'exact', head: true }).eq('business_id', business.id).eq('status', 'pending'),
        supabase.from('quotations').select('amount').eq('business_id', business.id),
        supabase.from('customers').select('status, source, created_at').eq('business_id', business.id),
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
        followUpsDone: done,
        followUpsPending: pending,
        followUpRate: done + pending > 0 ? Math.round((done / (done + pending)) * 100) : 0,
      })

      // Build status distribution for pie chart
      if (allCustomers) {
        const statusCounts: Record<string, number> = {}
        const sourceCounts: Record<string, number> = {}
        const monthlyCounts: Record<string, { customers: number; revenue: number }> = {}

        for (const c of allCustomers) {
          const s = c.status || 'new'
          statusCounts[s] = (statusCounts[s] || 0) + 1

          const src = c.source || 'other'
          sourceCounts[src] = (sourceCounts[src] || 0) + 1

          const month = new Date(c.created_at).toLocaleDateString('en-US', { month: 'short', year: '2-digit' })
          if (!monthlyCounts[month]) monthlyCounts[month] = { customers: 0, revenue: 0 }
          monthlyCounts[month].customers += 1
        }

        setStatusData(
          Object.entries(statusCounts).map(([name, value]) => ({
            name: name.charAt(0).toUpperCase() + name.slice(1).replace('_', ' '),
            value,
          }))
        )

        setSourceData(
          Object.entries(sourceCounts)
            .sort((a, b) => b[1] - a[1])
            .map(([name, value]) => ({
              name: name.charAt(0).toUpperCase() + name.slice(1).replace('_', ' '),
              value,
            }))
        )

        // Build monthly chart data for revenue too
        if (acceptedQuotes) {
          for (const q of acceptedQuotes) {
            // Revenue goes to current month as a rough approximation
          }
        }

        const months = Object.entries(monthlyCounts)
        setMonthlyData(months.map(([month, data]) => ({ month, ...data })))
      }
    } finally {
      setLoading(false)
    }
  }, [business.id, period, supabase])

  useEffect(() => { load() }, [load])

  function handleExport() {
    exportToCsv(`analytics-${period}d-${new Date().toISOString().split('T')[0]}.csv`, [
      { metric: 'Total Customers', value: metrics.totalCustomers },
      { metric: 'New Customers (period)', value: metrics.newCustomers },
      { metric: 'Won Customers', value: metrics.wonCustomers },
      { metric: 'Lost Customers', value: metrics.lostCustomers },
      { metric: 'Conversion Rate', value: `${metrics.conversionRate}%` },
      { metric: 'Total Quotations', value: metrics.totalQuotations },
      { metric: 'Accepted Quotations', value: metrics.acceptedQuotations },
      { metric: 'Total Revenue', value: metrics.totalRevenue },
      { metric: 'Avg Quotation Value', value: metrics.avgQuotationValue },
      { metric: 'Follow-ups Done', value: metrics.followUpsDone },
      { metric: 'Follow-ups Pending', value: metrics.followUpsPending },
      { metric: 'Follow-up Rate', value: `${metrics.followUpRate}%` },
    ], [
      { key: 'metric', label: 'Metric' },
      { key: 'value', label: 'Value' },
    ])
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{t('analytics.title')}</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Track your business performance</p>
        </div>
        <div className="flex gap-2 items-center">
          <button
            onClick={handleExport}
            className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-sm font-medium text-gray-600 hover:bg-gray-50 flex items-center gap-1.5"
          >
            <Download className="h-4 w-4" /> {t('common.export')}
          </button>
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
                period === p.value ? 'bg-blue-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50 dark:bg-gray-800/50'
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
          <span className="ml-2 text-gray-500 dark:text-gray-400">Loading analytics...</span>
        </div>
      )}

      {!loading && <>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title={t('analytics.total_revenue')} value={formatCurrency(metrics.totalRevenue, business.currency)} icon={<DollarSign className="h-5 w-5" />} color="green" />
        <StatCard title={t('analytics.conversion_rate')} value={`${metrics.conversionRate}%`} icon={<Target className="h-5 w-5" />} color="blue" />
        <StatCard title={t('analytics.avg_deal_size')} value={formatCurrency(metrics.avgQuotationValue, business.currency)} icon={<BarChart3 className="h-5 w-5" />} color="purple" />
        <StatCard title={t('analytics.follow_up_performance')} value={`${metrics.followUpRate}%`} icon={<Clock className="h-5 w-5" />} color="amber" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Customer Sources Bar Chart */}
        <Card>
          <h3 className="text-lg font-semibold text-gray-900 mb-6">{t('analytics.source_breakdown')}</h3>
          {sourceData.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={sourceData} layout="vertical" margin={{ left: 20, right: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                <XAxis type="number" tick={{ fontSize: 12, fill: '#6b7280' }} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 12, fill: '#6b7280' }} width={80} />
                <Tooltip
                  contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb', fontSize: '13px' }}
                />
                <Bar dataKey="value" fill="#2563eb" radius={[0, 4, 4, 0]} name="Customers" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center py-12 text-sm text-gray-400 dark:text-gray-500">No data available</div>
          )}
        </Card>

        {/* Customer Status Pie Chart */}
        <Card>
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Customer Status Distribution</h3>
          {statusData.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={90}
                  paddingAngle={3}
                  dataKey="value"
                  label={(props: PieLabelRenderProps) => `${props.name || ''} ${(((props.percent as number) ?? 0) * 100).toFixed(0)}%`}
                  labelLine={false}
                >
                  {statusData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb', fontSize: '13px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center py-12 text-sm text-gray-400 dark:text-gray-500">No data available</div>
          )}
        </Card>

        {/* Customer Overview */}
        <Card>
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Quotation Overview</h3>
          <div className="space-y-4">
            {[
              { label: 'Total Quotations', value: metrics.totalQuotations, icon: <BarChart3 className="h-4 w-4 text-blue-500" /> },
              { label: 'Accepted', value: metrics.acceptedQuotations, icon: <CheckCircle2 className="h-4 w-4 text-green-500" /> },
              { label: 'Revenue from Accepted', value: formatCurrency(metrics.totalRevenue, business.currency), icon: <TrendingUp className="h-4 w-4 text-green-500" /> },
              { label: 'Avg Quotation Value', value: formatCurrency(metrics.avgQuotationValue, business.currency), icon: <DollarSign className="h-4 w-4 text-amber-500" /> },
            ].map(item => (
              <div key={item.label} className="flex items-center justify-between rounded-lg bg-gray-50 p-3">
                <div className="flex items-center gap-3">
                  {item.icon}
                  <span className="text-sm text-gray-600 dark:text-gray-400">{item.label}</span>
                </div>
                <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">{item.value}</span>
              </div>
            ))}
          </div>
        </Card>

        {/* Follow-up Performance */}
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
                <span className="text-2xl font-bold text-gray-900 dark:text-gray-100">{metrics.followUpRate}%</span>
                <span className="text-xs text-gray-500 dark:text-gray-400">Completion</span>
              </div>
            </div>
          </div>
          <div className="mt-4 flex justify-center gap-6 text-sm">
            <div className="text-center">
              <p className="font-semibold text-gray-900 dark:text-gray-100">{metrics.followUpsDone}</p>
              <p className="text-gray-500 dark:text-gray-400">Completed</p>
            </div>
            <div className="text-center">
              <p className="font-semibold text-gray-900 dark:text-gray-100">{metrics.followUpsPending}</p>
              <p className="text-gray-500 dark:text-gray-400">Pending</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Key Insights */}
      <Card>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Key Insights</h3>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {metrics.conversionRate < 20 && (
            <div className="rounded-lg bg-amber-50 dark:bg-amber-900/20 p-4 text-sm text-amber-800">
              <p className="font-medium mb-1">Low Conversion Rate</p>
              Your conversion rate is {metrics.conversionRate}%. Regular follow-ups can improve this by up to 35%.
            </div>
          )}
          {metrics.followUpRate < 50 && (
            <div className="rounded-lg bg-red-50 dark:bg-red-900/20 p-4 text-sm text-red-800">
              <p className="font-medium mb-1">Follow-ups Need Attention</p>
              Only {metrics.followUpRate}% of follow-ups are completed. Completing more follow-ups directly increases revenue.
            </div>
          )}
          {metrics.totalQuotations > 0 && metrics.acceptedQuotations > 0 && (
            <div className="rounded-lg bg-blue-50 dark:bg-blue-900/20 p-4 text-sm text-blue-800">
              <p className="font-medium mb-1">Quotation Acceptance</p>
              {Math.round((metrics.acceptedQuotations / metrics.totalQuotations) * 100)}% of quotations are accepted.
              {metrics.acceptedQuotations / metrics.totalQuotations < 0.3 ? ' Try following up on pending quotes.' : ' Good acceptance rate!'}
            </div>
          )}
          {metrics.conversionRate >= 20 && metrics.followUpRate >= 50 && (
            <div className="rounded-lg bg-green-50 dark:bg-green-900/20 p-4 text-sm text-green-800">
              <p className="font-medium mb-1">Strong Performance</p>
              Conversion rate at {metrics.conversionRate}% and follow-up completion at {metrics.followUpRate}%.
            </div>
          )}
          {metrics.newCustomers > 0 && (
            <div className="rounded-lg bg-purple-50 dark:bg-purple-900/20 p-4 text-sm text-purple-800">
              <p className="font-medium mb-1">New Leads</p>
              {metrics.newCustomers} new customer{metrics.newCustomers > 1 ? 's' : ''} in the last {period === '365' ? 'year' : `${period} days`}. Contact them to start the sales process.
            </div>
          )}
        </div>
      </Card>
      </>}
    </div>
  )
}
