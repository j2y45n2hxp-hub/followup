'use client'

import { useEffect, useState, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useBusiness } from '@/hooks/use-business'
import { useLocale } from '@/components/locale-provider'
import { Card } from '@/components/ui/card'
import { formatCurrency, getRelativeTime, getWhatsAppUrl, PIPELINE_STAGES } from '@/lib/utils'
import type { Customer } from '@/types/database'
import { MessageSquare, GripVertical, TrendingUp, Users } from 'lucide-react'
import Link from 'next/link'

export default function PipelinePage() {
  const { business } = useBusiness()
  const { t } = useLocale()
  const [customersByStage, setCustomersByStage] = useState<Record<string, Customer[]>>({})
  const supabase = createClient()

  const load = useCallback(async () => {
    const { data } = await supabase
      .from('customers')
      .select('*')
      .eq('business_id', business.id)
      .order('updated_at', { ascending: false })

    const grouped: Record<string, Customer[]> = {}
    PIPELINE_STAGES.forEach(s => { grouped[s.value] = [] })
    ;(data || []).forEach((c: any) => {
      if (grouped[c.status]) grouped[c.status].push(c as Customer)
    })
    setCustomersByStage(grouped)
  }, [business.id, supabase])

  useEffect(() => { load() }, [load])

  async function moveCustomer(customerId: string, newStatus: string) {
    await supabase.from('customers').update({ status: newStatus }).eq('id', customerId)
    load()
  }

  const totalPipeline = Object.values(customersByStage).flat().reduce((s, c) => s + Number(c.estimated_value), 0)
  const wonRevenue = (customersByStage['won'] || []).reduce((s, c) => s + Number(c.estimated_value), 0)

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{t('pipeline.title')}</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Drag customers through your sales stages</p>
        </div>
        <div className="flex gap-4 text-sm">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-blue-600" />
            <span className="text-gray-500 dark:text-gray-400">Pipeline:</span>
            <span className="font-semibold text-gray-900 dark:text-gray-100">{formatCurrency(totalPipeline, business.currency)}</span>
          </div>
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-green-600" />
            <span className="text-gray-500 dark:text-gray-400">Won:</span>
            <span className="font-semibold text-green-700 dark:text-green-400">{formatCurrency(wonRevenue, business.currency)}</span>
          </div>
        </div>
      </div>

      <div className="flex gap-4 overflow-x-auto pb-4">
        {PIPELINE_STAGES.map(stage => {
          const stageCustomers = customersByStage[stage.value] || []
          const stageValue = stageCustomers.reduce((s, c) => s + Number(c.estimated_value), 0)

          return (
            <div
              key={stage.value}
              className="w-72 shrink-0 rounded-xl bg-gray-100 p-3"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault()
                const id = e.dataTransfer.getData('customerId')
                if (id) moveCustomer(id, stage.value)
              }}
            >
              <div className="mb-3 flex items-center justify-between px-1">
                <div className="flex items-center gap-2">
                  <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: stage.color }} />
                  <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">{stage.label}</span>
                  <span className="rounded-full bg-gray-200 px-2 py-0.5 text-xs font-medium text-gray-600 dark:text-gray-400">{stageCustomers.length}</span>
                </div>
                {stageValue > 0 && (
                  <span className="text-xs font-medium text-gray-500 dark:text-gray-400">{formatCurrency(stageValue, business.currency)}</span>
                )}
              </div>

              <div className="space-y-2">
                {stageCustomers.map(customer => (
                  <div
                    key={customer.id}
                    draggable
                    onDragStart={(e) => e.dataTransfer.setData('customerId', customer.id)}
                    className="cursor-grab rounded-lg border border-gray-200 bg-white p-3 shadow-sm transition-shadow hover:shadow-md active:cursor-grabbing"
                  >
                    <div className="flex items-start justify-between">
                      <Link href={`/customers/${customer.id}`} className="flex-1">
                        <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{customer.name}</p>
                        <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">{customer.service_requested || 'No service'}</p>
                      </Link>
                      {customer.phone && (
                        <a
                          href={getWhatsAppUrl(customer.phone)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded p-1 text-green-500 hover:bg-green-50 dark:hover:bg-green-900/20"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <MessageSquare className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>
                    {customer.estimated_value > 0 && (
                      <p className="mt-2 text-xs font-medium text-gray-700 dark:text-gray-300">{formatCurrency(customer.estimated_value, business.currency)}</p>
                    )}
                    <div className="mt-2 flex items-center justify-between text-xs text-gray-400 dark:text-gray-500">
                      <span className="capitalize">{customer.source.replace('_', ' ')}</span>
                      <span>{getRelativeTime(customer.updated_at)}</span>
                    </div>
                  </div>
                ))}

                {stageCustomers.length === 0 && (
                  <div className="rounded-lg border-2 border-dashed border-gray-200 py-6 text-center text-xs text-gray-400 dark:text-gray-500">
                    Drop customers here
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
