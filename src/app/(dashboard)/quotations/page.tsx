'use client'

import { useEffect, useState, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useBusiness } from '@/hooks/use-business'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, StatCard } from '@/components/ui/card'
import { StatusBadge } from '@/components/ui/badge'
import { Modal } from '@/components/ui/modal'
import { EmptyState } from '@/components/ui/empty-state'
import { sanitizeInput, exportToCsv } from '@/lib/utils'
import { formatCurrency, formatDate, generateQuotationNumber } from '@/lib/utils'
import type { Quotation, Customer } from '@/types/database'
import { useLocale } from '@/components/locale-provider'
import { Plus, FileText, Edit, Trash2, DollarSign, CheckCircle2, XCircle, Clock, Download } from 'lucide-react'

export default function QuotationsPage() {
  const { business } = useBusiness()
  const { t } = useLocale()
  const [quotations, setQuotations] = useState<Quotation[]>([])
  const [customers, setCustomers] = useState<Customer[]>([])
  const [statusFilter, setStatusFilter] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState<Quotation | null>(null)
  const supabase = createClient()

  const load = useCallback(async () => {
    let query = supabase
      .from('quotations')
      .select('*, customer:customers(id, name, phone)')
      .eq('business_id', business.id)
      .order('created_at', { ascending: false })

    if (statusFilter) query = query.eq('status', statusFilter)

    const [{ data: quots }, { data: custs }] = await Promise.all([
      query,
      supabase.from('customers').select('id, name').eq('business_id', business.id).order('name'),
    ])
    setQuotations((quots || []) as unknown as Quotation[])
    setCustomers((custs || []) as Customer[])
  }, [business.id, statusFilter, supabase])

  useEffect(() => { load() }, [load])

  const stats = {
    total: quotations.length,
    pending: quotations.filter(q => q.status === 'sent' || q.status === 'draft').length,
    accepted: quotations.filter(q => q.status === 'accepted').length,
    totalValue: quotations.reduce((s, q) => s + Number(q.amount), 0),
  }

  const [formError, setFormError] = useState('')

  async function handleSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setFormError('')
    const form = new FormData(e.currentTarget)
    const customerId = form.get('customer_id') as string
    const amount = parseFloat(form.get('amount') as string) || 0

    if (!customerId) { setFormError('Please select a customer'); return }
    if (amount <= 0) { setFormError('Amount must be greater than 0'); return }

    const data = {
      business_id: business.id,
      customer_id: customerId,
      quotation_number: sanitizeInput((form.get('quotation_number') as string) || '') || generateQuotationNumber(),
      description: sanitizeInput((form.get('description') as string) || '') || null,
      amount,
      currency: business.currency,
      status: form.get('status') as string || 'draft',
      expiration_date: (form.get('expiration_date') as string) || null,
    }

    if (editing) {
      await supabase.from('quotations').update(data).eq('id', editing.id)
    } else {
      await supabase.from('quotations').insert(data)
      await supabase.from('customers').update({ status: 'quoted' }).eq('id', data.customer_id).eq('status', 'new')
    }

    setShowModal(false)
    setEditing(null)
    load()
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this quotation?')) return
    await supabase.from('quotations').delete().eq('id', id)
    load()
  }

  async function updateStatus(id: string, status: string) {
    await supabase.from('quotations').update({ status }).eq('id', id)
    load()
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{t('quotations.title')}</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">{stats.total} quotations</p>
        </div>
        <div className="flex gap-2">
          {quotations.length > 0 && (
            <Button variant="outline" onClick={() => exportToCsv(
              `quotations-${new Date().toISOString().split('T')[0]}.csv`,
              quotations.map(q => ({
                number: q.quotation_number,
                customer: (q as unknown as { customer?: { name: string } }).customer?.name || '',
                description: q.description || '',
                amount: q.amount,
                currency: q.currency,
                status: q.status,
                expiration: q.expiration_date || '',
                created: formatDate(q.created_at),
              })),
              [
                { key: 'number', label: 'Quotation #' },
                { key: 'customer', label: 'Customer' },
                { key: 'description', label: 'Description' },
                { key: 'amount', label: 'Amount' },
                { key: 'currency', label: 'Currency' },
                { key: 'status', label: 'Status' },
                { key: 'expiration', label: 'Expiration Date' },
                { key: 'created', label: 'Created' },
              ]
            )}>
              <Download className="h-4 w-4" /> {t('common.export')}
            </Button>
          )}
          <Button onClick={() => { setEditing(null); setShowModal(true) }}>
            <Plus className="h-4 w-4" /> {t('quotations.add')}
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-4">
        <StatCard title="Total Quotations" value={stats.total} icon={<FileText className="h-5 w-5" />} color="blue" />
        <StatCard title="Pending" value={stats.pending} icon={<Clock className="h-5 w-5" />} color="amber" />
        <StatCard title="Accepted" value={stats.accepted} icon={<CheckCircle2 className="h-5 w-5" />} color="green" />
        <StatCard title="Total Value" value={formatCurrency(stats.totalValue, business.currency)} icon={<DollarSign className="h-5 w-5" />} color="purple" />
      </div>

      <Card padding={false}>
        <div className="border-b border-gray-200 p-4">
          <select
            className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white px-3 py-2 text-sm"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">{t('quotations.all_statuses')}</option>
            <option value="draft">Draft</option>
            <option value="sent">Sent</option>
            <option value="accepted">Accepted</option>
            <option value="rejected">Rejected</option>
            <option value="expired">Expired</option>
          </select>
        </div>

        {quotations.length === 0 ? (
          <EmptyState
            icon={<FileText className="h-8 w-8" />}
            title={t('quotations.no_quotations')}
            description={t('quotations.no_quotations_desc')}
            action={<Button onClick={() => { setEditing(null); setShowModal(true) }}><Plus className="h-4 w-4" /> {t('quotations.add')}</Button>}
            className="py-16"
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50 dark:bg-gray-800/50">
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Quotation</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase hidden md:table-cell">Customer</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase hidden lg:table-cell">Date</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                {quotations.map((q) => (
                  <tr key={q.id} className="hover:bg-gray-50 dark:bg-gray-800/50">
                    <td className="px-4 py-3">
                      <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{q.quotation_number}</p>
                      <p className="text-xs text-gray-500 truncate max-w-[200px]">{q.description || '—'}</p>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600 hidden md:table-cell">
                      {(q.customer as any)?.name || '—'}
                    </td>
                    <td className="px-4 py-3 text-sm font-medium text-gray-900 dark:text-gray-100">{formatCurrency(q.amount, q.currency)}</td>
                    <td className="px-4 py-3"><StatusBadge status={q.status} /></td>
                    <td className="px-4 py-3 text-sm text-gray-500 hidden lg:table-cell">{formatDate(q.created_at)}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        {q.status === 'draft' && (
                          <button onClick={() => updateStatus(q.id, 'sent')} className="rounded-lg px-2 py-1 text-xs font-medium text-blue-600 hover:bg-blue-50">
                            Mark Sent
                          </button>
                        )}
                        {q.status === 'sent' && (
                          <>
                            <button onClick={() => updateStatus(q.id, 'accepted')} className="rounded-lg px-2 py-1 text-xs font-medium text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20">Accept</button>
                            <button onClick={() => updateStatus(q.id, 'rejected')} className="rounded-lg px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-50">Reject</button>
                          </>
                        )}
                        <button onClick={() => { setEditing(q); setShowModal(true) }} className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700"><Edit className="h-4 w-4" /></button>
                        <button onClick={() => handleDelete(q.id)} className="rounded-lg p-1.5 text-gray-400 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Modal open={showModal} onClose={() => { setShowModal(false); setEditing(null); setFormError('') }} title={editing ? t('quotations.edit') : t('quotations.add')} size="lg">
        <form onSubmit={handleSave} className="space-y-4">
          {formError && <div className="rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 p-3 text-sm text-red-700 dark:text-red-400">{formError}</div>}
          <div className="grid gap-4 sm:grid-cols-2">
            <Input id="quotation_number" name="quotation_number" label="Quotation Number" defaultValue={editing?.quotation_number || generateQuotationNumber()} />
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Customer</label>
              <select name="customer_id" defaultValue={editing?.customer_id || ''} required className="block w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white px-3.5 py-2.5 text-sm">
                <option value="">{t('quotations.select_customer')}</option>
                {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <Input id="amount" name="amount" type="number" label={`Amount (${business.currency})`} defaultValue={editing?.amount || ''} required step="0.001" />
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Status</label>
              <select name="status" defaultValue={editing?.status || 'draft'} className="block w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white px-3.5 py-2.5 text-sm">
                <option value="draft">Draft</option>
                <option value="sent">Sent</option>
                <option value="accepted">Accepted</option>
                <option value="rejected">Rejected</option>
                <option value="expired">Expired</option>
              </select>
            </div>
            <Input id="expiration_date" name="expiration_date" type="date" label="Expiration Date" defaultValue={editing?.expiration_date?.split('T')[0] || ''} />
          </div>
          <Textarea id="description" name="description" label="Description" defaultValue={editing?.description || ''} rows={3} placeholder="Describe the quotation..." />
          <div className="flex justify-end gap-3 pt-4 border-t dark:border-gray-700">
            <Button type="button" variant="outline" onClick={() => { setShowModal(false); setEditing(null) }}>{t('common.cancel')}</Button>
            <Button type="submit">{editing ? t('common.save') : t('quotations.add')}</Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
