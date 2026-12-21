'use client'

import { useEffect, useState, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useBusiness } from '@/hooks/use-business'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card } from '@/components/ui/card'
import { StatusBadge } from '@/components/ui/badge'
import { Modal } from '@/components/ui/modal'
import { EmptyState } from '@/components/ui/empty-state'
import { formatDate, getWhatsAppUrl, getRelativeTime } from '@/lib/utils'
import type { FollowUp, Customer } from '@/types/database'
import { useLocale } from '@/components/locale-provider'
import {
  Plus, Clock, CheckCircle2, AlertTriangle, CalendarDays,
  MessageSquare, Edit, Trash2, RotateCcw
} from 'lucide-react'

type TabType = 'due_today' | 'overdue' | 'upcoming' | 'completed'

export default function FollowUpsPage() {
  const { business } = useBusiness()
  const { t } = useLocale()
  const [followUps, setFollowUps] = useState<FollowUp[]>([])
  const [customers, setCustomers] = useState<Customer[]>([])
  const [tab, setTab] = useState<TabType>('due_today')
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState<FollowUp | null>(null)
  const supabase = createClient()
  const today = new Date().toISOString().split('T')[0]

  const load = useCallback(async () => {
    let query = supabase
      .from('follow_ups')
      .select('*, customer:customers(id, name, phone)')
      .eq('business_id', business.id)

    if (tab === 'due_today') {
      query = query.eq('status', 'pending').eq('due_date', today)
    } else if (tab === 'overdue') {
      query = query.eq('status', 'pending').lt('due_date', today)
    } else if (tab === 'upcoming') {
      query = query.eq('status', 'pending').gt('due_date', today)
    } else {
      query = query.eq('status', 'completed')
    }

    query = query.order('due_date', { ascending: tab !== 'completed' })

    const [{ data: fups }, { data: custs }] = await Promise.all([
      query,
      supabase.from('customers').select('id, name').eq('business_id', business.id).order('name'),
    ])
    setFollowUps((fups || []) as unknown as FollowUp[])
    setCustomers((custs || []) as Customer[])
  }, [business.id, tab, today, supabase])

  useEffect(() => { load() }, [load])

  async function handleSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const data = {
      business_id: business.id,
      customer_id: form.get('customer_id') as string,
      category: form.get('category') as string || 'general',
      description: (form.get('description') as string) || null,
      due_date: form.get('due_date') as string,
      due_time: (form.get('due_time') as string) || null,
      status: 'pending' as const,
    }

    if (editing) {
      await supabase.from('follow_ups').update(data).eq('id', editing.id)
    } else {
      await supabase.from('follow_ups').insert(data)
      await supabase.from('customers').update({ next_follow_up: `${data.due_date}T${data.due_time || '09:00'}:00` }).eq('id', data.customer_id)
    }

    setShowModal(false)
    setEditing(null)
    load()
  }

  async function markComplete(id: string) {
    await supabase.from('follow_ups').update({ status: 'completed', completed_at: new Date().toISOString() }).eq('id', id)
    load()
  }

  async function reschedule(fu: FollowUp) {
    const newDate = new Date(fu.due_date)
    newDate.setDate(newDate.getDate() + 1)
    await supabase.from('follow_ups').update({ due_date: newDate.toISOString().split('T')[0], status: 'pending' }).eq('id', fu.id)
    load()
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this follow-up?')) return
    await supabase.from('follow_ups').delete().eq('id', id)
    load()
  }

  const tabs: { key: TabType; label: string; icon: React.ReactNode }[] = [
    { key: 'due_today', label: t('follow_ups.due_today'), icon: <Clock className="h-4 w-4" /> },
    { key: 'overdue', label: t('follow_ups.overdue'), icon: <AlertTriangle className="h-4 w-4" /> },
    { key: 'upcoming', label: t('follow_ups.upcoming'), icon: <CalendarDays className="h-4 w-4" /> },
    { key: 'completed', label: t('status.completed'), icon: <CheckCircle2 className="h-4 w-4" /> },
  ]

  const defaultDate = new Date()
  defaultDate.setDate(defaultDate.getDate() + 1)

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{t('follow_ups.title')}</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">{t('follow_ups.no_follow_ups_desc')}</p>
        </div>
        <Button onClick={() => { setEditing(null); setShowModal(true) }}>
          <Plus className="h-4 w-4" /> {t('follow_ups.add')}
        </Button>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2">
        {tabs.map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
              tab === t.key
                ? 'bg-blue-600 text-white'
                : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50 dark:bg-gray-800/50'
            }`}
          >
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {followUps.length === 0 ? (
        <Card>
          <EmptyState
            icon={<Clock className="h-8 w-8" />}
            title={t('follow_ups.no_follow_ups')}
            description={t('follow_ups.no_follow_ups_desc')}
            action={tab !== 'completed' ? <Button onClick={() => { setEditing(null); setShowModal(true) }}><Plus className="h-4 w-4" /> {t('follow_ups.add')}</Button> : undefined}
          />
        </Card>
      ) : (
        <div className="space-y-3">
          {followUps.map(fu => (
            <Card key={fu.id} className="transition-shadow hover:shadow-md">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-4 flex-1">
                  <div className={`mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                    tab === 'overdue' ? 'bg-red-100 dark:bg-red-900/30 text-red-600' :
                    tab === 'completed' ? 'bg-green-100 dark:bg-green-900/30 text-green-600' :
                    tab === 'due_today' ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-600' :
                    'bg-blue-100 dark:bg-blue-900/30 text-blue-600'
                  }`}>
                    {tab === 'completed' ? <CheckCircle2 className="h-5 w-5" /> :
                     tab === 'overdue' ? <AlertTriangle className="h-5 w-5" /> :
                     <Clock className="h-5 w-5" />}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">{(fu.customer as any)?.name || 'Unknown'}</h3>
                      <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600 capitalize">{fu.category.replace(/_/g, ' ')}</span>
                    </div>
                    <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">{fu.description || 'No description'}</p>
                    <div className="mt-2 flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400">
                      <span>{formatDate(fu.due_date)}</span>
                      {fu.due_time && <span>{fu.due_time}</span>}
                      <span>{getRelativeTime(fu.due_date)}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  {tab !== 'completed' && (
                    <>
                      <button onClick={() => markComplete(fu.id)} className="rounded-lg p-1.5 text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20" title="Mark Complete">
                        <CheckCircle2 className="h-4 w-4" />
                      </button>
                      <button onClick={() => reschedule(fu)} className="rounded-lg p-1.5 text-blue-600 hover:bg-blue-50" title="Reschedule +1 day">
                        <RotateCcw className="h-4 w-4" />
                      </button>
                      {(fu.customer as any)?.phone && (
                        <a href={getWhatsAppUrl((fu.customer as any).phone)} target="_blank" rel="noopener noreferrer" className="rounded-lg p-1.5 text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20" title="WhatsApp">
                          <MessageSquare className="h-4 w-4" />
                        </a>
                      )}
                    </>
                  )}
                  <button onClick={() => { setEditing(fu); setShowModal(true) }} className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700"><Edit className="h-4 w-4" /></button>
                  <button onClick={() => handleDelete(fu.id)} className="rounded-lg p-1.5 text-gray-400 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal open={showModal} onClose={() => { setShowModal(false); setEditing(null) }} title={editing ? t('follow_ups.edit') : t('follow_ups.add')}>
        <form onSubmit={handleSave} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Customer</label>
            <select name="customer_id" defaultValue={editing?.customer_id || ''} required className="block w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white px-3.5 py-2.5 text-sm">
              <option value="">{t('quotations.select_customer')}</option>
              {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Category</label>
            <select name="category" defaultValue={editing?.category || 'general'} className="block w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white px-3.5 py-2.5 text-sm">
              <option value="first_contact">{t('category.first_contact')}</option>
              <option value="quotation_follow_up">{t('category.quotation_follow_up')}</option>
              <option value="payment_reminder">{t('category.payment_reminder')}</option>
              <option value="service_reminder">{t('category.service_reminder')}</option>
              <option value="general">{t('category.general')}</option>
            </select>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input id="due_date" name="due_date" type="date" label="Due Date" defaultValue={editing?.due_date || defaultDate.toISOString().split('T')[0]} required />
            <Input id="due_time" name="due_time" type="time" label="Time (optional)" defaultValue={editing?.due_time || ''} />
          </div>
          <Textarea id="description" name="description" label="Description" defaultValue={editing?.description || ''} rows={3} placeholder="Follow-up details..." />

          {!editing && (
            <div className="rounded-lg bg-blue-50 dark:bg-blue-900/20 p-3 text-sm text-blue-700 dark:text-blue-400">
              <strong>Suggested schedule:</strong> 24h (first reminder), 48h (second), 5 days (final).
            </div>
          )}

          <div className="flex justify-end gap-3 pt-4 border-t dark:border-gray-700">
            <Button type="button" variant="outline" onClick={() => { setShowModal(false); setEditing(null) }}>{t('common.cancel')}</Button>
            <Button type="submit">{editing ? t('common.save') : t('follow_ups.add')}</Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
