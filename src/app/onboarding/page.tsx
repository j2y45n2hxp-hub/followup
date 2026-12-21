'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { BUSINESS_CATEGORIES, GCC_COUNTRIES } from '@/lib/utils'
import { Bell, Building2, Globe, Target, Users, ChevronRight, ChevronLeft } from 'lucide-react'

const STEPS = [
  { title: 'Business Info', icon: <Building2 className="h-5 w-5" /> },
  { title: 'Location', icon: <Globe className="h-5 w-5" /> },
  { title: 'Team Size', icon: <Users className="h-5 w-5" /> },
  { title: 'Objective', icon: <Target className="h-5 w-5" /> },
]

const OBJECTIVES = [
  'Stop losing quotations without response',
  'Follow up with customers automatically',
  'Get recurring monthly revenue',
  'Sell follow-up services as a subscription',
  'Organize all customers in one place',
]

export default function OnboardingPage() {
  const [step, setStep] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [data, setData] = useState({
    business_name: '',
    category: '',
    country: 'OM',
    employee_count: '1',
    objective: '',
  })
  const router = useRouter()
  const supabase = createClient()

  function update(key: string, value: string) {
    setData(prev => ({ ...prev, [key]: value }))
  }

  async function finish() {
    setLoading(true)
    setError('')

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      router.push('/login')
      return
    }

    const country = GCC_COUNTRIES.find(c => c.code === data.country) || GCC_COUNTRIES[0]
    const businessId = crypto.randomUUID()

    const { error: bizError } = await supabase
      .from('businesses')
      .insert({
        id: businessId,
        name: data.business_name,
        category: data.category,
        country: data.country,
        currency: country.currency,
        timezone: country.timezone,
        employee_count: parseInt(data.employee_count) || 1,
        objective: data.objective,
      })

    if (bizError) {
      setError(bizError.message)
      setLoading(false)
      return
    }

    const { error: memberError } = await supabase
      .from('business_members')
      .insert({
        business_id: businessId,
        user_id: user.id,
        role: 'owner',
      })

    if (memberError) {
      setError(memberError.message)
      setLoading(false)
      return
    }

    const { error: subError } = await supabase
      .from('subscriptions')
      .insert({
        business_id: businessId,
        plan: 'starter',
        status: 'trialing',
        customer_limit: 50,
      })

    if (subError) {
      setError(subError.message)
      setLoading(false)
      return
    }

    await supabase.rpc('create_default_templates', { p_business_id: businessId })

    router.push('/dashboard')
  }

  function canNext() {
    if (step === 0) return data.business_name.trim() && data.category
    if (step === 1) return data.country
    if (step === 2) return data.employee_count
    if (step === 3) return data.objective
    return true
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gray-50 px-6 py-12">
      <div className="mb-8 flex items-center gap-2">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600">
          <Bell className="h-5 w-5 text-white" />
        </div>
        <span className="text-2xl font-bold text-gray-900 dark:text-gray-100">FollowUp</span>
      </div>

      <div className="w-full max-w-lg">
        <div className="mb-8 flex items-center justify-center gap-2">
          {STEPS.map((s, i) => (
            <div key={i} className="flex items-center gap-2">
              <div className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium transition-colors ${
                i <= step ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-500 dark:text-gray-400'
              }`}>
                {i + 1}
              </div>
              {i < STEPS.length - 1 && (
                <div className={`h-0.5 w-8 transition-colors ${i < step ? 'bg-blue-600' : 'bg-gray-200'}`} />
              )}
            </div>
          ))}
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-8 shadow-sm">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">{STEPS[step].title}</h2>

          {error && <div className="mt-4 rounded-lg bg-red-50 dark:bg-red-900/20 p-3 text-sm text-red-700 dark:text-red-400">{error}</div>}

          <div className="mt-6 space-y-4">
            {step === 0 && (
              <>
                <Input
                  id="business_name"
                  label="Business Name"
                  placeholder="e.g. Al-Rashdi Auto Repair"
                  value={data.business_name}
                  onChange={(e) => update('business_name', e.target.value)}
                  required
                />
                <Select
                  id="category"
                  label="Business Category"
                  placeholder="Select a category"
                  value={data.category}
                  onChange={(e) => update('category', e.target.value)}
                  options={BUSINESS_CATEGORIES.map(c => ({ value: c, label: c }))}
                />
              </>
            )}

            {step === 1 && (
              <Select
                id="country"
                label="Country"
                value={data.country}
                onChange={(e) => update('country', e.target.value)}
                options={GCC_COUNTRIES.map(c => ({ value: c.code, label: `${c.name} (${c.currency})` }))}
              />
            )}

            {step === 2 && (
              <div className="grid grid-cols-3 gap-3">
                {['1', '2-5', '6-10', '11-25', '26-50', '50+'].map((size) => (
                  <button
                    key={size}
                    onClick={() => update('employee_count', size.replace(/[^0-9]/g, '') || '1')}
                    className={`rounded-xl border-2 p-4 text-center transition-colors ${
                      data.employee_count === (size.replace(/[^0-9]/g, '') || '1')
                        ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="text-lg font-semibold">{size}</div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">employees</div>
                  </button>
                ))}
              </div>
            )}

            {step === 3 && (
              <div className="space-y-3">
                {OBJECTIVES.map((obj) => (
                  <button
                    key={obj}
                    onClick={() => update('objective', obj)}
                    className={`flex w-full items-center gap-3 rounded-xl border-2 p-4 text-left transition-colors ${
                      data.objective === obj
                        ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className={`h-4 w-4 rounded-full border-2 ${
                      data.objective === obj ? 'border-blue-600 bg-blue-600' : 'border-gray-300'
                    }`}>
                      {data.objective === obj && (
                        <div className="flex h-full items-center justify-center">
                          <div className="h-1.5 w-1.5 rounded-full bg-white dark:bg-gray-800" />
                        </div>
                      )}
                    </div>
                    <span className="text-sm font-medium">{obj}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="mt-8 flex items-center justify-between">
            {step > 0 ? (
              <Button variant="ghost" onClick={() => setStep(step - 1)}>
                <ChevronLeft className="h-4 w-4" /> Back
              </Button>
            ) : <div />}

            {step < STEPS.length - 1 ? (
              <Button onClick={() => setStep(step + 1)} disabled={!canNext()}>
                Next <ChevronRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button onClick={finish} loading={loading} disabled={!canNext()}>
                Launch FollowUp <ChevronRight className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
