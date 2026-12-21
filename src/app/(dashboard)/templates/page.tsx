'use client'

import { useEffect, useState, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useBusiness } from '@/hooks/use-business'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Modal } from '@/components/ui/modal'
import { EmptyState } from '@/components/ui/empty-state'
import { Badge } from '@/components/ui/badge'
import { MessageSquare, Plus, Edit, Trash2, Copy, ExternalLink } from 'lucide-react'
import { useLocale } from '@/components/locale-provider'

interface Template {
  id: string
  business_id: string
  name: string
  category: string
  content: string
  variables: string[]
  created_at: string
}

const TEMPLATE_CATEGORIES = [
  { value: 'follow_up', label: 'Follow-up' },
  { value: 'quotation', label: 'Quotation' },
  { value: 'reminder', label: 'Reminder' },
  { value: 'thank_you', label: 'Thank You' },
  { value: 'promotion', label: 'Promotion' },
  { value: 'general', label: 'General' },
]

const DEFAULT_TEMPLATES = [
  {
    name: 'Initial Follow-up',
    category: 'follow_up',
    content: 'Hi {{customer_name}}, this is {{business_name}}. Thank you for your interest in our {{service}} service. We wanted to follow up and see if you have any questions about our quotation. Feel free to reach out anytime!',
  },
  {
    name: 'Quotation Sent',
    category: 'quotation',
    content: 'Hi {{customer_name}}, we have sent you a quotation for {{service}} worth {{amount}}. Please review it at your convenience and let us know if you have any questions. - {{business_name}}',
  },
  {
    name: 'Gentle Reminder',
    category: 'reminder',
    content: 'Hi {{customer_name}}, just a friendly reminder about our pending quotation for {{service}}. We would love to help you get started. Let us know if you need any changes. - {{business_name}}',
  },
  {
    name: 'Service Complete Thank You',
    category: 'thank_you',
    content: 'Hi {{customer_name}}, thank you for choosing {{business_name}}! We hope you are satisfied with our {{service}} service. If you need anything in the future, do not hesitate to reach out. We appreciate your business!',
  },
  {
    name: 'Special Offer',
    category: 'promotion',
    content: 'Hi {{customer_name}}, {{business_name}} has a special offer for you! Get a discount on our {{service}} service this month. Contact us to learn more. Limited time offer!',
  },
]

function extractVariables(content: string): string[] {
  const matches = content.match(/\{\{(\w+)\}\}/g) || []
  return [...new Set(matches.map(m => m.replace(/[{}]/g, '')))]
}

export default function TemplatesPage() {
  const { business } = useBusiness()
  const { t } = useLocale()
  const [templates, setTemplates] = useState<Template[]>([])
  const [showModal, setShowModal] = useState(false)
  const [editTemplate, setEditTemplate] = useState<Template | null>(null)
  const [name, setName] = useState('')
  const [category, setCategory] = useState('follow_up')
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState<string | null>(null)
  const supabase = createClient()

  const load = useCallback(async () => {
    if (!business) return
    const { data } = await supabase
      .from('message_templates')
      .select('*')
      .eq('business_id', business.id)
      .order('category', { ascending: true })
    setTemplates((data || []) as Template[])
  }, [business, supabase])

  useEffect(() => { load() }, [load])

  function openCreate() {
    setEditTemplate(null)
    setName('')
    setCategory('follow_up')
    setContent('')
    setShowModal(true)
  }

  function openEdit(t: Template) {
    setEditTemplate(t)
    setName(t.name)
    setCategory(t.category)
    setContent(t.content)
    setShowModal(true)
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    if (!business) return
    setLoading(true)
    const variables = extractVariables(content)
    if (editTemplate) {
      await supabase.from('message_templates').update({ name, category, content, variables }).eq('id', editTemplate.id)
    } else {
      await supabase.from('message_templates').insert({ business_id: business.id, name, category, content, variables })
    }
    setLoading(false)
    setShowModal(false)
    load()
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this template?')) return
    await supabase.from('message_templates').delete().eq('id', id)
    load()
  }

  async function addDefaults() {
    if (!business) return
    setLoading(true)
    const inserts = DEFAULT_TEMPLATES.map(t => ({
      business_id: business.id,
      name: t.name,
      category: t.category,
      content: t.content,
      variables: extractVariables(t.content),
    }))
    await supabase.from('message_templates').insert(inserts)
    setLoading(false)
    load()
  }

  function previewMessage(template: Template) {
    return template.content
      .replace(/\{\{customer_name\}\}/g, 'Mohammed')
      .replace(/\{\{business_name\}\}/g, business?.name || 'Your Business')
      .replace(/\{\{service\}\}/g, 'AC Maintenance')
      .replace(/\{\{amount\}\}/g, 'OMR 150.000')
  }

  function copyToClipboard(text: string, id: string) {
    navigator.clipboard.writeText(text)
    setCopied(id)
    setTimeout(() => setCopied(null), 2000)
  }

  function openWhatsApp(template: Template, phone?: string) {
    const msg = previewMessage(template)
    const url = phone
      ? `https://wa.me/${phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(msg)}`
      : `https://wa.me/?text=${encodeURIComponent(msg)}`
    window.open(url, '_blank')
  }

  const categoryColors: Record<string, 'blue' | 'green' | 'amber' | 'purple' | 'red' | 'default'> = {
    follow_up: 'blue',
    quotation: 'amber',
    reminder: 'purple',
    thank_you: 'green',
    promotion: 'red',
    general: 'default',
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{t('templates.title')}</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">WhatsApp message templates for quick customer communication</p>
        </div>
        <div className="flex gap-2">
          {templates.length === 0 && (
            <Button variant="outline" onClick={addDefaults} loading={loading}>
              Add Defaults
            </Button>
          )}
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" /> {t('templates.add')}
          </Button>
        </div>
      </div>

      {templates.length === 0 ? (
        <Card>
          <EmptyState
            icon={<MessageSquare className="h-8 w-8" />}
            title={t('templates.no_templates')}
            description="Create WhatsApp message templates for quick follow-ups, quotations, and more."
            action={<Button onClick={addDefaults} loading={loading}>Add Default Templates</Button>}
          />
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {templates.map(t => (
            <Card key={t.id} className="flex flex-col">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">{t.name}</h3>
                  <Badge variant={categoryColors[t.category] || 'default'} className="mt-1">
                    {TEMPLATE_CATEGORIES.find(c => c.value === t.category)?.label || t.category}
                  </Badge>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => openEdit(t)} className="rounded p-1 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-gray-600 dark:text-gray-400">
                    <Edit className="h-4 w-4" />
                  </button>
                  <button onClick={() => handleDelete(t.id)} className="rounded p-1 text-gray-400 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <p className="flex-1 text-sm text-gray-600 mb-4 line-clamp-3">{previewMessage(t)}</p>

              {(t.variables?.length ?? 0) > 0 && (
                <div className="mb-3 flex flex-wrap gap-1">
                  {(t.variables || []).map(v => (
                    <span key={v} className="rounded bg-gray-100 px-2 py-0.5 text-xs text-gray-500 dark:text-gray-400">
                      {`{{${v}}}`}
                    </span>
                  ))}
                </div>
              )}

              <div className="flex gap-2 border-t border-gray-100 pt-3">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={() => copyToClipboard(previewMessage(t), t.id)}
                >
                  {copied === t.id ? (
                    <><span className="text-green-600">Copied!</span></>
                  ) : (
                    <><Copy className="h-3 w-3" /> Copy</>
                  )}
                </Button>
                <Button
                  size="sm"
                  className="flex-1 bg-green-600 hover:bg-green-700"
                  onClick={() => openWhatsApp(t)}
                >
                  <ExternalLink className="h-3 w-3" /> WhatsApp
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal open={showModal} onClose={() => setShowModal(false)} title={editTemplate ? t('templates.edit') : t('templates.add')}>
        <form onSubmit={handleSave} className="space-y-4">
          <Input
            id="template_name"
            label="Template Name"
            placeholder="e.g. Initial Follow-up"
            value={name}
            onChange={e => setName(e.target.value)}
            required
          />
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Category</label>
            <select
              value={category}
              onChange={e => setCategory(e.target.value)}
              className="block w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white px-3.5 py-2.5 text-sm"
            >
              {TEMPLATE_CATEGORIES.map(c => (
                <option key={c.value} value={c.value}>{c.label}</option>
              ))}
            </select>
          </div>
          <Textarea
            id="template_content"
            label="Message Content"
            placeholder="Hi {{customer_name}}, ..."
            value={content}
            onChange={e => setContent(e.target.value)}
            rows={5}
            required
          />
          <div className="rounded-lg bg-gray-50 p-3">
            <p className="text-xs font-medium text-gray-700 mb-1">Available variables:</p>
            <div className="flex flex-wrap gap-1.5">
              {['customer_name', 'business_name', 'service', 'amount', 'phone'].map(v => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setContent(c => c + `{{${v}}}`)}
                  className="rounded bg-white border border-gray-200 px-2 py-0.5 text-xs text-gray-600 hover:bg-blue-50 dark:bg-blue-900/20 hover:border-blue-200 hover:text-blue-700 dark:text-blue-400"
                >
                  {`{{${v}}}`}
                </button>
              ))}
            </div>
          </div>
          {content && (
            <div className="rounded-lg bg-green-50 dark:bg-green-900/20 p-3">
              <p className="text-xs font-medium text-green-700 mb-1">Preview:</p>
              <p className="text-sm text-green-800">
                {content
                  .replace(/\{\{customer_name\}\}/g, 'Mohammed')
                  .replace(/\{\{business_name\}\}/g, business?.name || 'Your Business')
                  .replace(/\{\{service\}\}/g, 'AC Maintenance')
                  .replace(/\{\{amount\}\}/g, 'OMR 150.000')
                  .replace(/\{\{phone\}\}/g, '+96891234567')}
              </p>
            </div>
          )}
          <div className="flex justify-end gap-3 pt-4 border-t dark:border-gray-700">
            <Button type="button" variant="outline" onClick={() => setShowModal(false)}>Cancel</Button>
            <Button type="submit" loading={loading}>{editTemplate ? 'Update' : 'Create'} Template</Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
