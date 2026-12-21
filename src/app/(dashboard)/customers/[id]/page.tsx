'use client'

import { useEffect, useState, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { useBusiness } from '@/hooks/use-business'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Modal } from '@/components/ui/modal'
import { StatusBadge, Badge } from '@/components/ui/badge'
import { useLocale } from '@/components/locale-provider'
import { formatCurrency, formatDate, getWhatsAppUrl, getRelativeTime } from '@/lib/utils'
import type { Customer, Quotation, FollowUp, Activity } from '@/types/database'
import {
  ArrowLeft, MessageSquare, Phone, Mail, Building2,
  FileText, Clock, Edit, Trash2, Plus, Send, ExternalLink,
  Calendar, CheckCircle2, AlertCircle
} from 'lucide-react'

interface Template {
  id: string
  name: string
  category: string
  content: string
  variables: string[]
}

export default function CustomerDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { business } = useBusiness()
  const { t } = useLocale()
  const [customer, setCustomer] = useState<Customer | null>(null)
  const [quotations, setQuotations] = useState<Quotation[]>([])
  const [followUps, setFollowUps] = useState<FollowUp[]>([])
  const [activities, setActivities] = useState<Activity[]>([])
  const [templates, setTemplates] = useState<Template[]>([])
  const [showTemplateModal, setShowTemplateModal] = useState(false)
  const [showFollowUpModal, setShowFollowUpModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null)
  const [customMessage, setCustomMessage] = useState('')
  const [fuCategory, setFuCategory] = useState('initial_contact')
  const [fuDate, setFuDate] = useState('')
  const [fuDescription, setFuDescription] = useState('')
  const [editName, setEditName] = useState('')
  const [editPhone, setEditPhone] = useState('')
  const [editEmail, setEditEmail] = useState('')
  const [editCompany, setEditCompany] = useState('')
  const [editNotes, setEditNotes] = useState('')
  const [editStatus, setEditStatus] = useState('')
  const [saving, setSaving] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  const load = useCallback(async () => {
    const [{ data: cust }, { data: quots }, { data: fups }, { data: acts }] = await Promise.all([
      supabase.from('customers').select('*').eq('id', id).single(),
      supabase.from('quotations').select('*').eq('customer_id', id).order('created_at', { ascending: false }),
      supabase.from('follow_ups').select('*').eq('customer_id', id).order('due_date', { ascending: false }),
      supabase.from('activities').select('*, profile:profiles(full_name)').eq('customer_id', id).order('created_at', { ascending: false }).limit(20),
    ])
    if (cust) setCustomer(cust as Customer)
    setQuotations((quots || []) as Quotation[])
    setFollowUps((fups || []) as FollowUp[])
    setActivities((acts || []) as unknown as Activity[])
  }, [id, supabase])

  useEffect(() => { load() }, [load])

  useEffect(() => {
    if (!business) return
    supabase.from('message_templates').select('id, name, category, content, variables')
      .eq('business_id', business.id)
      .then(({ data }) => setTemplates((data || []) as Template[]))
  }, [business, supabase])

  function fillTemplate(template: Template): string {
    return template.content
      .replace(/\{\{customer_name\}\}/g, customer?.name || '')
      .replace(/\{\{business_name\}\}/g, business?.name || '')
      .replace(/\{\{service\}\}/g, customer?.service_requested || '')
      .replace(/\{\{amount\}\}/g, quotations[0] ? formatCurrency(quotations[0].amount, quotations[0].currency) : '')
      .replace(/\{\{phone\}\}/g, customer?.phone || '')
  }

  function openTemplateModal() {
    setSelectedTemplate(null)
    setCustomMessage('')
    setShowTemplateModal(true)
  }

  function selectTemplate(t: Template) {
    setSelectedTemplate(t)
    setCustomMessage(fillTemplate(t))
  }

  function sendWhatsApp(message: string) {
    if (!customer?.phone) return
    const url = `https://wa.me/${customer.phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(message)}`
    window.open(url, '_blank')
    supabase.from('activities').insert({
      business_id: business.id,
      customer_id: customer.id,
      user_id: (supabase.auth.getUser() as any)?.data?.user?.id,
      action: 'whatsapp_sent',
      description: `WhatsApp message sent: "${message.slice(0, 60)}${message.length > 60 ? '...' : ''}"`,
    }).then(() => load())
    setShowTemplateModal(false)
  }

  async function createFollowUp(e: React.FormEvent) {
    e.preventDefault()
    if (!business || !customer) return
    setSaving(true)
    const { data: { user } } = await supabase.auth.getUser()
    await supabase.from('follow_ups').insert({
      business_id: business.id,
      customer_id: customer.id,
      assigned_to: user?.id,
      category: fuCategory,
      due_date: fuDate,
      description: fuDescription,
      status: 'pending',
    })
    await supabase.from('activities').insert({
      business_id: business.id,
      customer_id: customer.id,
      user_id: user?.id,
      action: 'follow_up_created',
      description: `Follow-up scheduled for ${formatDate(fuDate)}`,
    })
    setSaving(false)
    setShowFollowUpModal(false)
    setFuDescription('')
    setFuDate('')
    load()
  }

  function openEditModal() {
    if (!customer) return
    setEditName(customer.name)
    setEditPhone(customer.phone || '')
    setEditEmail(customer.email || '')
    setEditCompany(customer.company || '')
    setEditNotes(customer.notes || '')
    setEditStatus(customer.status)
    setShowEditModal(true)
  }

  async function saveCustomer(e: React.FormEvent) {
    e.preventDefault()
    if (!customer) return
    setSaving(true)
    await supabase.from('customers').update({
      name: editName,
      phone: editPhone || null,
      email: editEmail || null,
      company: editCompany || null,
      notes: editNotes || null,
      status: editStatus,
    }).eq('id', customer.id)
    setSaving(false)
    setShowEditModal(false)
    load()
  }

  async function deleteCustomer() {
    if (!confirm('Are you sure you want to delete this customer? This cannot be undone.')) return
    await supabase.from('customers').delete().eq('id', id)
    router.push('/customers')
  }

  async function completeFollowUp(fuId: string) {
    await supabase.from('follow_ups').update({ status: 'completed', completed_at: new Date().toISOString() }).eq('id', fuId)
    if (customer) {
      const { data: { user } } = await supabase.auth.getUser()
      await supabase.from('activities').insert({
        business_id: business.id,
        customer_id: customer.id,
        user_id: user?.id,
        action: 'follow_up_completed',
        description: 'Follow-up marked as completed',
      })
    }
    load()
  }

  if (!customer) {
    return <div className="flex h-64 items-center justify-center text-gray-500 dark:text-gray-400">Loading...</div>
  }

  const pendingFollowUps = followUps.filter(f => f.status === 'pending')
  const completedFollowUps = followUps.filter(f => f.status === 'completed')
  const totalQuotationValue = quotations.reduce((sum, q) => sum + (q.amount || 0), 0)

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <button onClick={() => router.back()} className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 dark:text-gray-300">
          <ArrowLeft className="h-4 w-4" /> {t('common.back')}
        </button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-700 font-semibold text-sm">
              {customer.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">{customer.name}</h1>
              <p className="text-sm text-gray-500 dark:text-gray-400">{customer.service_requested || t('common.no_service')}</p>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {customer.phone && (
            <Button
              variant="outline"
              className="bg-green-50 dark:bg-green-900/20 text-green-700 border-green-200 hover:bg-green-100 dark:hover:bg-green-900/30"
              onClick={openTemplateModal}
            >
              <MessageSquare className="h-4 w-4" /> WhatsApp
            </Button>
          )}
          {customer.phone && (
            <a href={`tel:${customer.phone}`}>
              <Button variant="outline"><Phone className="h-4 w-4" /> Call</Button>
            </a>
          )}
          <Button variant="outline" onClick={openEditModal}>
            <Edit className="h-4 w-4" /> {t('common.edit')}
          </Button>
          <Button variant="outline" className="text-red-600 hover:bg-red-50" onClick={deleteCustomer}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Card className="!p-4">
          <p className="text-xs text-gray-500 dark:text-gray-400">{t('common.status')}</p>
          <div className="mt-1"><StatusBadge status={customer.status} /></div>
        </Card>
        <Card className="!p-4">
          <p className="text-xs text-gray-500 dark:text-gray-400">{t('nav.quotations')}</p>
          <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">{quotations.length}</p>
        </Card>
        <Card className="!p-4">
          <p className="text-xs text-gray-500 dark:text-gray-400">{t('common.amount')}</p>
          <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">{formatCurrency(totalQuotationValue, business?.currency)}</p>
        </Card>
        <Card className="!p-4">
          <p className="text-xs text-gray-500 dark:text-gray-400">{t('nav.follow_ups')}</p>
          <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">{pendingFollowUps.length} pending</p>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-1">
          <Card>
            <h3 className="text-sm font-semibold text-gray-900 uppercase mb-4">{t('customers.contact_info')}</h3>
            <dl className="space-y-3">
              {[
                { icon: <Phone className="h-4 w-4" />, label: t('common.phone'), value: customer.phone },
                { icon: <Mail className="h-4 w-4" />, label: t('common.email'), value: customer.email },
                { icon: <Building2 className="h-4 w-4" />, label: 'Company', value: customer.company },
              ].map(item => (
                <div key={item.label} className="flex items-start gap-3">
                  <div className="mt-0.5 text-gray-400 dark:text-gray-500">{item.icon}</div>
                  <div>
                    <dt className="text-xs text-gray-500 dark:text-gray-400">{item.label}</dt>
                    <dd className="text-sm text-gray-900 dark:text-gray-100">{item.value || '—'}</dd>
                  </div>
                </div>
              ))}
            </dl>
          </Card>

          <Card>
            <h3 className="text-sm font-semibold text-gray-900 uppercase mb-4">{t('customers.details')}</h3>
            <dl className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500 dark:text-gray-400">Status</span>
                <StatusBadge status={customer.status} />
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500 dark:text-gray-400">Source</span>
                <span className="text-gray-900 capitalize">{customer.source.replace('_', ' ')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500 dark:text-gray-400">Value</span>
                <span className="font-medium text-gray-900 dark:text-gray-100">{formatCurrency(customer.estimated_value, business?.currency)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500 dark:text-gray-400">Added</span>
                <span className="text-gray-900 dark:text-gray-100">{formatDate(customer.created_at)}</span>
              </div>
            </dl>
          </Card>

          {customer.notes && (
            <Card>
              <h3 className="text-sm font-semibold text-gray-900 uppercase mb-2">{t('common.notes')}</h3>
              <p className="text-sm text-gray-600 whitespace-pre-wrap">{customer.notes}</p>
            </Card>
          )}
        </div>

        <div className="space-y-6 lg:col-span-2">
          <Card>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-gray-900 uppercase">Quotations ({quotations.length})</h3>
              <Link href="/quotations"><Button variant="ghost" size="sm"><Plus className="h-4 w-4" /> Add</Button></Link>
            </div>
            {quotations.length === 0 ? (
              <p className="py-4 text-center text-sm text-gray-500 dark:text-gray-400">No quotations yet</p>
            ) : (
              <div className="space-y-2">
                {quotations.map(q => (
                  <div key={q.id} className="flex items-center justify-between rounded-lg border border-gray-100 p-3">
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{q.quotation_number}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">{q.description || 'No description'}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-medium text-gray-900 dark:text-gray-100">{formatCurrency(q.amount, q.currency)}</span>
                      <StatusBadge status={q.status} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-gray-900 uppercase">Follow-ups ({followUps.length})</h3>
              <Button variant="ghost" size="sm" onClick={() => { setFuDate(''); setFuDescription(''); setShowFollowUpModal(true) }}>
                <Plus className="h-4 w-4" /> Add
              </Button>
            </div>
            {followUps.length === 0 ? (
              <p className="py-4 text-center text-sm text-gray-500 dark:text-gray-400">No follow-ups scheduled</p>
            ) : (
              <div className="space-y-2">
                {followUps.map(fu => (
                  <div key={fu.id} className="flex items-center justify-between rounded-lg border border-gray-100 p-3">
                    <div className="flex items-center gap-3">
                      <div className={`h-2 w-2 rounded-full ${fu.status === 'completed' ? 'bg-green-500' : fu.status === 'pending' && new Date(fu.due_date) < new Date() ? 'bg-red-500' : 'bg-amber-500'}`} />
                      <div>
                        <p className="text-sm font-medium text-gray-900 capitalize">{fu.category.replace('_', ' ')}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">{fu.description || formatDate(fu.due_date)}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <StatusBadge status={fu.status} />
                      {fu.status === 'pending' && (
                        <button
                          onClick={() => completeFollowUp(fu.id)}
                          className="rounded p-1 text-gray-400 hover:bg-green-50 dark:bg-green-900/20 hover:text-green-600"
                          title="Mark complete"
                        >
                          <CheckCircle2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card>
            <h3 className="text-sm font-semibold text-gray-900 uppercase mb-4">{t('customers.history')}</h3>
            {activities.length === 0 ? (
              <p className="py-4 text-center text-sm text-gray-500 dark:text-gray-400">No activity recorded</p>
            ) : (
              <div className="space-y-3">
                {activities.map(a => (
                  <div key={a.id} className="flex gap-3">
                    <div className={`mt-1 h-2 w-2 shrink-0 rounded-full ${
                      a.action === 'whatsapp_sent' ? 'bg-green-500' :
                      a.action === 'follow_up_completed' ? 'bg-blue-500' :
                      a.action === 'quotation_created' ? 'bg-amber-500' :
                      'bg-gray-300'
                    }`} />
                    <div>
                      <p className="text-sm text-gray-900 dark:text-gray-100">{a.description}</p>
                      <p className="text-xs text-gray-400 dark:text-gray-500">{getRelativeTime(a.created_at)}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>

      {/* WhatsApp Template Modal */}
      <Modal open={showTemplateModal} onClose={() => setShowTemplateModal(false)} title={t('templates.use')}>
        <div className="space-y-4">
          {templates.length > 0 && !selectedTemplate && (
            <>
              <p className="text-sm text-gray-500 dark:text-gray-400">Choose a template or write a custom message:</p>
              <div className="grid gap-2 max-h-60 overflow-y-auto">
                {templates.map(t => (
                  <button
                    key={t.id}
                    onClick={() => selectTemplate(t)}
                    className="flex items-start gap-3 rounded-lg border border-gray-200 p-3 text-left hover:border-blue-300 hover:bg-blue-50 dark:bg-blue-900/20 transition-colors"
                  >
                    <MessageSquare className="mt-0.5 h-4 w-4 text-green-600 shrink-0" />
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{t.name}</p>
                      <p className="text-xs text-gray-500 line-clamp-2">{fillTemplate(t)}</p>
                    </div>
                  </button>
                ))}
              </div>
              <div className="border-t pt-3">
                <button
                  onClick={() => { setSelectedTemplate(null); setCustomMessage('') }}
                  className="text-sm text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
                >
                  Or write a custom message
                </button>
              </div>
            </>
          )}

          {(selectedTemplate || templates.length === 0) && (
            <>
              {selectedTemplate && (
                <div className="flex items-center gap-2">
                  <Badge variant="green">{selectedTemplate.name}</Badge>
                  <button onClick={() => setSelectedTemplate(null)} className="text-xs text-gray-400 hover:text-gray-600 dark:text-gray-400">Change template</button>
                </div>
              )}
              <Textarea
                id="whatsapp_message"
                label="Message"
                value={customMessage}
                onChange={e => setCustomMessage(e.target.value)}
                rows={5}
                placeholder="Type your message..."
              />
            </>
          )}

          <div className="flex justify-end gap-3 pt-2 border-t dark:border-gray-700">
            <Button variant="outline" onClick={() => setShowTemplateModal(false)}>{t('common.cancel')}</Button>
            <Button
              className="bg-green-600 hover:bg-green-700"
              onClick={() => sendWhatsApp(customMessage || (selectedTemplate ? fillTemplate(selectedTemplate) : ''))}
              disabled={!customMessage && !selectedTemplate}
            >
              <Send className="h-4 w-4" /> Send via WhatsApp
            </Button>
          </div>
        </div>
      </Modal>

      {/* Add Follow-up Modal */}
      <Modal open={showFollowUpModal} onClose={() => setShowFollowUpModal(false)} title={t('follow_ups.add')}>
        <form onSubmit={createFollowUp} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Category</label>
            <select
              value={fuCategory}
              onChange={e => setFuCategory(e.target.value)}
              className="block w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white px-3.5 py-2.5 text-sm"
            >
              <option value="initial_contact">Initial Contact</option>
              <option value="quotation_follow_up">Quotation Follow-up</option>
              <option value="negotiation">Negotiation</option>
              <option value="service_check">Service Check</option>
              <option value="payment_reminder">Payment Reminder</option>
              <option value="general">General</option>
            </select>
          </div>
          <Input
            id="follow_up_date"
            label="Due Date"
            type="date"
            value={fuDate}
            onChange={e => setFuDate(e.target.value)}
            required
          />
          <Textarea
            id="follow_up_description"
            label="Description"
            value={fuDescription}
            onChange={e => setFuDescription(e.target.value)}
            rows={3}
            placeholder="What needs to be done?"
          />
          <div className="flex justify-end gap-3 pt-4 border-t dark:border-gray-700">
            <Button type="button" variant="outline" onClick={() => setShowFollowUpModal(false)}>{t('common.cancel')}</Button>
            <Button type="submit" loading={saving}>{t('follow_ups.add')}</Button>
          </div>
        </form>
      </Modal>

      {/* Edit Customer Modal */}
      <Modal open={showEditModal} onClose={() => setShowEditModal(false)} title={t('customers.edit')}>
        <form onSubmit={saveCustomer} className="space-y-4">
          <Input id="edit_name" label="Name" value={editName} onChange={e => setEditName(e.target.value)} required />
          <Input id="edit_phone" label="Phone" value={editPhone} onChange={e => setEditPhone(e.target.value)} placeholder="+968..." />
          <Input id="edit_email" label="Email" type="email" value={editEmail} onChange={e => setEditEmail(e.target.value)} />
          <Input id="edit_company" label="Company" value={editCompany} onChange={e => setEditCompany(e.target.value)} />
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Status</label>
            <select
              value={editStatus}
              onChange={e => setEditStatus(e.target.value)}
              className="block w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white px-3.5 py-2.5 text-sm"
            >
              <option value="new">New</option>
              <option value="contacted">Contacted</option>
              <option value="qualified">Qualified</option>
              <option value="negotiation">Negotiation</option>
              <option value="won">Won</option>
              <option value="lost">Lost</option>
            </select>
          </div>
          <Textarea id="edit_notes" label="Notes" value={editNotes} onChange={e => setEditNotes(e.target.value)} rows={3} />
          <div className="flex justify-end gap-3 pt-4 border-t dark:border-gray-700">
            <Button type="button" variant="outline" onClick={() => setShowEditModal(false)}>{t('common.cancel')}</Button>
            <Button type="submit" loading={saving}>{t('common.save')}</Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
