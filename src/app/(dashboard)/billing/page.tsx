'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useBusiness } from '@/hooks/use-business'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { StatusBadge } from '@/components/ui/badge'
import { formatDate, SUBSCRIPTION_PLANS } from '@/lib/utils'
import { CreditCard, CheckCircle2, ArrowRight } from 'lucide-react'
import { useLocale } from '@/components/locale-provider'

export default function BillingPage() {
  const { business, subscription, isOwner, refresh } = useBusiness()
  const { t } = useLocale()
  const [upgrading, setUpgrading] = useState(false)
  const supabase = createClient()

  const currentPlan = subscription?.plan || 'starter'
  const planInfo = SUBSCRIPTION_PLANS[currentPlan as keyof typeof SUBSCRIPTION_PLANS]

  async function changePlan(plan: string) {
    if (!subscription || !isOwner) return
    setUpgrading(true)
    const limits: Record<string, number> = { starter: 50, business: 300, pro: -1 }
    await supabase.from('subscriptions').update({
      plan,
      customer_limit: limits[plan] || 50,
      status: 'active',
    }).eq('id', subscription.id)
    await refresh()
    setUpgrading(false)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{t('billing.title')}</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">Manage your subscription and billing</p>
      </div>

      <Card>
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{t('billing.current_plan')}</h3>
            <div className="mt-2 flex items-center gap-3">
              <span className="text-3xl font-bold text-gray-900 dark:text-gray-100">{planInfo.name}</span>
              <StatusBadge status={subscription?.status || 'trialing'} />
            </div>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              {planInfo.price} OMR/month · {planInfo.customerLimit === -1 ? 'Unlimited' : planInfo.customerLimit} customers
            </p>
            {subscription && (
              <p className="mt-2 text-xs text-gray-400 dark:text-gray-500">
                Current period: {formatDate(subscription.current_period_start)} — {formatDate(subscription.current_period_end)}
              </p>
            )}
          </div>
          <div className="rounded-lg bg-blue-50 dark:bg-blue-900/20 p-3 text-blue-600">
            <CreditCard className="h-6 w-6" />
          </div>
        </div>
      </Card>

      <div className="grid gap-6 md:grid-cols-3">
        {(Object.entries(SUBSCRIPTION_PLANS) as [string, typeof SUBSCRIPTION_PLANS[keyof typeof SUBSCRIPTION_PLANS]][]).map(([key, plan]) => {
          const isCurrent = key === currentPlan
          return (
            <Card key={key} className={isCurrent ? 'border-blue-600 ring-1 ring-blue-600' : ''}>
              {isCurrent && <div className="mb-4 text-xs font-semibold text-blue-600 uppercase">{t('billing.current')}</div>}
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{plan.name}</h3>
              <div className="mt-2 flex items-baseline gap-1">
                <span className="text-3xl font-bold">{plan.price}</span>
                <span className="text-gray-500 dark:text-gray-400">OMR{t('billing.per_month')}</span>
              </div>
              <ul className="mt-6 space-y-2">
                {plan.features.map(f => (
                  <li key={f} className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                    <CheckCircle2 className="h-4 w-4 text-green-500 shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>
              {isOwner && !isCurrent && (
                <Button
                  className="mt-6 w-full"
                  variant={key === 'business' ? 'primary' : 'outline'}
                  onClick={() => changePlan(key)}
                  loading={upgrading}
                >
                  {SUBSCRIPTION_PLANS[key as keyof typeof SUBSCRIPTION_PLANS].price > planInfo.price ? t('billing.upgrade') : t('billing.downgrade')} to {plan.name}
                </Button>
              )}
              {isCurrent && (
                <div className="mt-6 rounded-lg bg-blue-50 dark:bg-blue-900/20 p-3 text-center text-sm text-blue-700 dark:text-blue-400">
                  This is your current plan
                </div>
              )}
            </Card>
          )
        })}
      </div>

      <Card>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Payment Setup</h3>
        <div className="rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 p-4 text-sm text-amber-800">
          <p className="font-medium">Payment integration ready for configuration</p>
          <p className="mt-1">The billing system is built and ready. Connect a payment provider that supports your business jurisdiction (Oman/GCC) to accept live payments. Plans can be switched in the meantime for testing.</p>
        </div>
      </Card>
    </div>
  )
}
