'use client'

import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { useBusiness } from '@/hooks/use-business'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Card } from '@/components/ui/card'
import { StatusBadge } from '@/components/ui/badge'
import { Modal } from '@/components/ui/modal'
import { Textarea } from '@/components/ui/textarea'
import { EmptyState } from '@/components/ui/empty-state'
import { useLocale } from '@/components/locale-provider'
import { formatCurrency, formatDate, getWhatsAppUrl, CUSTOMER_SOURCES, getInitials, sanitizeInput, validatePhone, validateEmail } from '@/lib/utils'
import type { Customer } from '@/types/database'
import {
  Plus, Search, Filter, Users, MessageSquare, Phone,
  MoreHorizontal, Trash2, Edit, Eye, Download
} from 'lucide-react'

export default function CustomersPage() {
  const { business } = useBusiness()
  const { t } = useLocale()
  const [customers, setCustomers] = useState<Customer[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [sourceFilter, setSourceFilter] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null)
  const supabase = createClient()

  const loadCustomers = useCallback(async () => {
    let query = supabase
      .from('customers')
      .select('*')
      .eq('business_id', business.id)
      .order('created_at', { ascending: false })

    if (statusFilter) query = query.eq('status', statusFilter)
    if (sourceFilter) query = query.eq('source', sourceFilter)
    if (search) query = query.ilike('name', `%${search}%`)

    const { data } = await query
    setCustomers((data || []) as Customer[])
    setLoading(false)
  }, [business.id, statusFilter, sourceFilter, search, supabase])

  useEffect(() => {
    loadCustomers()
  }, [loadCustomers])

  const [formError, setFormError] = useState('')

  async function handleSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setFormError('')
    const form = new FormData(e.currentTarget)
    const name = sanitizeInput(form.get('name') as string)
    const phone = sanitizeInput((form.get('phone') as string) || '')
    const email = sanitizeInput((form.get('email') as string) || '')

    if (!name) { setFormError('Customer name is required'); return }
    if (phone && !validatePhone(phone)) { setFormError('Invalid phone number format'); return }
    if (email && !validateEmail(email)) { setFormError('Invalid email format'); return }

    const customerData = {
      business_id: business.id,
      name,
      phone: phone || null,
      email: email || null,
      company: sanitizeInput((form.get('company') as string) || '') || null,
      service_requested: sanitizeInput((form.get('service_requested') as string) || '') || null,
      source: form.get('source') as string || 'other',
      status: form.get('status') as string || 'new',
      estimated_value: parseFloat(form.get('estimated_value') as string) || 0,
      notes: sanitizeInput((form.get('notes') as string) || '') || null,
    }

    if (editingCustomer) {
      await supabase.from('customers').update(customerData).eq('id', editingCustomer.id)
    } else {
      await supabase.from('customers').insert(customerData)
      await supabase.from('activities').insert({
        business_id: business.id,
        user_id: (await supabase.auth.getUser()).data.user!.id,
        action: 'customer_created',
        description: `Added new customer: ${customerData.name}`,
      })
    }

    setShowModal(false)
    setEditingCustomer(null)
    loadCustomers()
  }

  async function handleDelete(id: string) {
    if (!confirm('Are you sure you want to delete this customer?')) return
    await supabase.from('customers').delete().eq('id', id)
    loadCustomers()
  }

  function exportCSV() {
    const headers = ['Name', 'Phone', 'Email', 'Company', 'Service', 'Status', 'Source', 'Value', 'Added']
    const rows = customers.map(c => [
      c.name, c.phone || '', c.email || '', c.company || '',
      c.service_requested || '', c.status, c.source,
      c.estimated_value?.toString() || '0', formatDate(c.created_at),
    ])
    const csv = [headers, ...rows].map(r => r.map(v => `"${v.replace(/"/g, '""')}"`).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `customers-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{t('customers.title')}</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">{customers.length} {t('customers.total')}</p>
        </div>
        <div className="flex gap-2">
          {customers.length > 0 && (
            <Button variant="outline" onClick={exportCSV}>
              <Download className="h-4 w-4" /> {t('common.export')}
            </Button>
          )}
          <Button onClick={() => { setEditingCustomer(null); setShowModal(true) }}>
            <Plus className="h-4 w-4" /> {t('customers.add')}
          </Button>
        </div>
      </div>

      <Card padding={false}>
        <div className="flex flex-col gap-3 border-b border-gray-200 p-4 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 dark:text-gray-500" />
            <input
              type="text"
              placeholder={t('customers.search')}
              className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white py-2.5 pl-10 pr-4 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white px-3 py-2.5 text-sm"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">{t('customers.all_statuses')}</option>
            <option value="new">{t('status.new')}</option>
            <option value="contacted">{t('status.contacted')}</option>
            <option value="quoted">{t('status.quoted')}</option>
            <option value="follow_up">{t('status.follow_up')}</option>
            <option value="won">{t('status.won')}</option>
            <option value="lost">{t('status.lost')}</option>
          </select>
          <select
            className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white px-3 py-2.5 text-sm"
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value)}
          >
            <option value="">{t('customers.all_sources')}</option>
            {CUSTOMER_SOURCES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </div>

        {customers.length === 0 ? (
          <EmptyState
            icon={<Users className="h-8 w-8" />}
            title={t('customers.no_customers')}
            description={t('customers.no_customers_desc')}
            action={
              <Button onClick={() => { setEditingCustomer(null); setShowModal(true) }}>
                <Plus className="h-4 w-4" /> {t('customers.add')}
              </Button>
            }
            className="py-16"
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50 dark:bg-gray-800/50">
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Customer</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase hidden md:table-cell">Service</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase hidden sm:table-cell">Source</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase hidden lg:table-cell">Value</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                {customers.map((c) => (
                  <tr key={c.id} className="hover:bg-gray-50 dark:bg-gray-800/50">
                    <td className="px-4 py-3">
                      <Link href={`/customers/${c.id}`} className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gray-100 text-xs font-medium text-gray-600 dark:text-gray-400">
                          {getInitials(c.name)}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{c.name}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">{c.phone || c.email || '—'}</p>
                        </div>
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600 hidden md:table-cell">{c.service_requested || '—'}</td>
                    <td className="px-4 py-3 text-sm text-gray-600 hidden sm:table-cell capitalize">{c.source.replace('_', ' ')}</td>
                    <td className="px-4 py-3"><StatusBadge status={c.status} /></td>
                    <td className="px-4 py-3 text-sm font-medium text-gray-900 hidden lg:table-cell">
                      {c.estimated_value > 0 ? formatCurrency(c.estimated_value, business.currency) : '—'}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        {c.phone && (
                          <a
                            href={getWhatsAppUrl(c.phone)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="rounded-lg p-1.5 text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20"
                            title="WhatsApp"
                          >
                            <MessageSquare className="h-4 w-4" />
                          </a>
                        )}
                        <button
                          onClick={() => { setEditingCustomer(c); setShowModal(true) }}
                          className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-gray-600 dark:text-gray-400"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(c.id)}
                          className="rounded-lg p-1.5 text-gray-400 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Modal
        open={showModal}
        onClose={() => { setShowModal(false); setEditingCustomer(null); setFormError('') }}
        title={editingCustomer ? t('customers.edit') : t('customers.add')}
        size="lg"
      >
        <form onSubmit={handleSave} className="space-y-4">
          {formError && <div className="rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 p-3 text-sm text-red-700 dark:text-red-400">{formError}</div>}
          <div className="grid gap-4 sm:grid-cols-2">
            <Input id="name" name="name" label="Full Name" required defaultValue={editingCustomer?.name} placeholder="Ahmed Al-Rashdi" />
            <Input id="phone" name="phone" type="tel" label="Phone" defaultValue={editingCustomer?.phone || ''} placeholder="+968 9XXX XXXX" />
            <Input id="email" name="email" type="email" label="Email" defaultValue={editingCustomer?.email || ''} placeholder="ahmed@example.com" />
            <Input id="company" name="company" label="Company" defaultValue={editingCustomer?.company || ''} placeholder="Company name" />
            <Input id="service_requested" name="service_requested" label="Requested Service" defaultValue={editingCustomer?.service_requested || ''} placeholder="e.g. AC Maintenance" />
            <Select
              id="source"
              name="source"
              label="Source"
              defaultValue={editingCustomer?.source || 'other'}
              options={CUSTOMER_SOURCES}
            />
            <select
              name="status"
              defaultValue={editingCustomer?.status || 'new'}
              className="block w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white px-3.5 py-2.5 text-sm"
            >
              <option value="new">New</option>
              <option value="contacted">Contacted</option>
              <option value="quoted">Quoted</option>
              <option value="follow_up">Follow Up</option>
              <option value="won">Won</option>
              <option value="lost">Lost</option>
            </select>
            <Input id="estimated_value" name="estimated_value" type="number" label="Estimated Value" defaultValue={editingCustomer?.estimated_value || ''} placeholder="0.000" step="0.001" />
          </div>
          <Textarea id="notes" name="notes" label="Notes" defaultValue={editingCustomer?.notes || ''} placeholder="Internal notes..." rows={3} />
          <div className="flex justify-end gap-3 pt-4 border-t dark:border-gray-700">
            <Button type="button" variant="outline" onClick={() => { setShowModal(false); setEditingCustomer(null) }}>{t('common.cancel')}</Button>
            <Button type="submit">{editingCustomer ? t('common.save') : t('customers.add')}</Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
