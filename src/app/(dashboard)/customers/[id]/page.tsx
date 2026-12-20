'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { useBusiness } from '@/hooks/use-business'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { StatusBadge } from '@/components/ui/badge'
import { formatCurrency, formatDate, getWhatsAppUrl, getRelativeTime } from '@/lib/utils'
import type { Customer, Quotation, FollowUp, Activity } from '@/types/database'
import {
  ArrowLeft, MessageSquare, Phone, Mail, Building2,
  FileText, Clock, Edit, Trash2, Plus
} from 'lucide-react'

export default function CustomerDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { business } = useBusiness()
  const [customer, setCustomer] = useState<Customer | null>(null)
  const [quotations, setQuotations] = useState<Quotation[]>([])
  const [followUps, setFollowUps] = useState<FollowUp[]>([])
  const [activities, setActivities] = useState<Activity[]>([])
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    async function load() {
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
    }
    load()
  }, [id, supabase])

  if (!customer) {
    return <div className="flex h-64 items-center justify-center text-gray-500">Loading...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <button onClick={() => router.back()} className="rounded-lg p-2 hover:bg-gray-100">
          <ArrowLeft className="h-5 w-5 text-gray-600" />
        </button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-gray-900">{customer.name}</h1>
          <p className="text-sm text-gray-500">{customer.service_requested || 'No service specified'}</p>
        </div>
        <div className="flex gap-2">
          {customer.phone && (
            <a href={getWhatsAppUrl(customer.phone)} target="_blank" rel="noopener noreferrer">
              <Button variant="outline" className="bg-green-50 text-green-700 border-green-200 hover:bg-green-100">
                <MessageSquare className="h-4 w-4" /> WhatsApp
              </Button>
            </a>
          )}
          {customer.phone && (
            <a href={`tel:${customer.phone}`}>
              <Button variant="outline"><Phone className="h-4 w-4" /> Call</Button>
            </a>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-1">
          <Card>
            <h3 className="text-sm font-semibold text-gray-900 uppercase mb-4">Contact Info</h3>
            <dl className="space-y-3">
              {[
                { icon: <Phone className="h-4 w-4" />, label: 'Phone', value: customer.phone },
                { icon: <Mail className="h-4 w-4" />, label: 'Email', value: customer.email },
                { icon: <Building2 className="h-4 w-4" />, label: 'Company', value: customer.company },
              ].map(item => (
                <div key={item.label} className="flex items-start gap-3">
                  <div className="mt-0.5 text-gray-400">{item.icon}</div>
                  <div>
                    <dt className="text-xs text-gray-500">{item.label}</dt>
                    <dd className="text-sm text-gray-900">{item.value || '—'}</dd>
                  </div>
                </div>
              ))}
            </dl>
          </Card>

          <Card>
            <h3 className="text-sm font-semibold text-gray-900 uppercase mb-4">Details</h3>
            <dl className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Status</span>
                <StatusBadge status={customer.status} />
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Source</span>
                <span className="text-gray-900 capitalize">{customer.source.replace('_', ' ')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Value</span>
                <span className="font-medium text-gray-900">{formatCurrency(customer.estimated_value, business.currency)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Added</span>
                <span className="text-gray-900">{formatDate(customer.created_at)}</span>
              </div>
            </dl>
          </Card>

          {customer.notes && (
            <Card>
              <h3 className="text-sm font-semibold text-gray-900 uppercase mb-2">Notes</h3>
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
              <p className="py-4 text-center text-sm text-gray-500">No quotations yet</p>
            ) : (
              <div className="space-y-2">
                {quotations.map(q => (
                  <div key={q.id} className="flex items-center justify-between rounded-lg border border-gray-100 p-3">
                    <div>
                      <p className="text-sm font-medium text-gray-900">{q.quotation_number}</p>
                      <p className="text-xs text-gray-500">{q.description || 'No description'}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-medium text-gray-900">{formatCurrency(q.amount, q.currency)}</span>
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
              <Link href="/follow-ups"><Button variant="ghost" size="sm"><Plus className="h-4 w-4" /> Add</Button></Link>
            </div>
            {followUps.length === 0 ? (
              <p className="py-4 text-center text-sm text-gray-500">No follow-ups scheduled</p>
            ) : (
              <div className="space-y-2">
                {followUps.map(fu => (
                  <div key={fu.id} className="flex items-center justify-between rounded-lg border border-gray-100 p-3">
                    <div className="flex items-center gap-3">
                      <div className={`h-2 w-2 rounded-full ${fu.status === 'completed' ? 'bg-green-500' : fu.status === 'pending' && new Date(fu.due_date) < new Date() ? 'bg-red-500' : 'bg-amber-500'}`} />
                      <div>
                        <p className="text-sm font-medium text-gray-900 capitalize">{fu.category.replace('_', ' ')}</p>
                        <p className="text-xs text-gray-500">{fu.description || formatDate(fu.due_date)}</p>
                      </div>
                    </div>
                    <StatusBadge status={fu.status} />
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card>
            <h3 className="text-sm font-semibold text-gray-900 uppercase mb-4">Activity History</h3>
            {activities.length === 0 ? (
              <p className="py-4 text-center text-sm text-gray-500">No activity recorded</p>
            ) : (
              <div className="space-y-3">
                {activities.map(a => (
                  <div key={a.id} className="flex gap-3">
                    <div className="mt-1 h-2 w-2 shrink-0 rounded-full bg-gray-300" />
                    <div>
                      <p className="text-sm text-gray-900">{a.description}</p>
                      <p className="text-xs text-gray-400">{getRelativeTime(a.created_at)}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  )
}
