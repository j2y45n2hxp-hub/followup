'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useBusiness } from '@/hooks/use-business'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { GCC_COUNTRIES, BUSINESS_CATEGORIES, exportToCsv, formatDate } from '@/lib/utils'
import { Building2, User, Bell, Database, Download, AlertTriangle } from 'lucide-react'
import { useLocale } from '@/components/locale-provider'

export default function SettingsPage() {
  const { business, profile, isOwner, refresh } = useBusiness()
  const { t } = useLocale()
  const [tab, setTab] = useState('business')
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const supabase = createClient()

  async function saveBusiness(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setSaving(true)
    const form = new FormData(e.currentTarget)
    const country = GCC_COUNTRIES.find(c => c.code === form.get('country')) || GCC_COUNTRIES[0]
    await supabase.from('businesses').update({
      name: form.get('name') as string,
      category: form.get('category') as string,
      country: form.get('country') as string,
      currency: country.currency,
      timezone: country.timezone,
      phone: (form.get('phone') as string) || null,
    }).eq('id', business.id)
    setMessage('Business settings saved')
    setSaving(false)
    refresh()
    setTimeout(() => setMessage(''), 3000)
  }

  async function saveProfile(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setSaving(true)
    const form = new FormData(e.currentTarget)
    await supabase.from('profiles').update({
      full_name: form.get('full_name') as string,
      phone: (form.get('phone') as string) || null,
    }).eq('id', profile.id)

    const newPassword = form.get('new_password') as string
    if (newPassword && newPassword.length >= 8) {
      await supabase.auth.updateUser({ password: newPassword })
    }

    setMessage('Profile updated')
    setSaving(false)
    refresh()
    setTimeout(() => setMessage(''), 3000)
  }

  async function exportData(table: string) {
    setSaving(true)
    const { data } = await supabase.from(table).select('*').eq('business_id', business.id)
    if (data && data.length > 0) {
      exportToCsv(`${table}-${new Date().toISOString().split('T')[0]}.csv`, data)
      setMessage(`Exported ${data.length} ${table} records`)
    } else {
      setMessage(`No ${table} data to export`)
    }
    setSaving(false)
    setTimeout(() => setMessage(''), 3000)
  }

  const tabs = [
    { key: 'business', label: t('settings.general'), icon: <Building2 className="h-4 w-4" /> },
    { key: 'account', label: t('settings.general'), icon: <User className="h-4 w-4" /> },
    { key: 'notifications', label: t('settings.notifications_tab'), icon: <Bell className="h-4 w-4" /> },
    { key: 'data', label: t('settings.data'), icon: <Database className="h-4 w-4" /> },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{t('settings.title')}</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">Manage your business and account settings</p>
      </div>

      {message && (
        <div className="rounded-lg bg-green-50 dark:bg-green-900/20 p-3 text-sm text-green-700 dark:text-green-400">{message}</div>
      )}

      <div className="flex gap-2">
        {tabs.map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium ${
              tab === t.key ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50 dark:bg-gray-800/50'
            }`}
          >
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {tab === 'business' && (
        <Card>
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Business Information</h3>
          <form onSubmit={saveBusiness} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input id="name" name="name" label="Business Name" defaultValue={business.name} required disabled={!isOwner} />
              <Select
                id="category"
                name="category"
                label="Category"
                defaultValue={business.category}
                options={BUSINESS_CATEGORIES.map(c => ({ value: c, label: c }))}
                disabled={!isOwner}
              />
              <Select
                id="country"
                name="country"
                label="Country"
                defaultValue={business.country}
                options={GCC_COUNTRIES.map(c => ({ value: c.code, label: `${c.name} (${c.currency})` }))}
                disabled={!isOwner}
              />
              <Input id="phone" name="phone" type="tel" label="Business Phone" defaultValue={business.phone || ''} disabled={!isOwner} />
            </div>
            {isOwner && (
              <div className="pt-4 border-t dark:border-gray-700">
                <Button type="submit" loading={saving}>{t('common.save')}</Button>
              </div>
            )}
          </form>
        </Card>
      )}

      {tab === 'account' && (
        <Card>
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Account Settings</h3>
          <form onSubmit={saveProfile} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input id="full_name" name="full_name" label="Full Name" defaultValue={profile.full_name} required />
              <Input id="email" name="email" type="email" label="Email" defaultValue={profile.email} disabled />
              <Input id="phone" name="phone" type="tel" label="Phone" defaultValue={profile.phone || ''} />
              <Input id="new_password" name="new_password" type="password" label="New Password" placeholder="Leave blank to keep current" minLength={8} />
            </div>
            <div className="pt-4 border-t dark:border-gray-700">
              <Button type="submit" loading={saving}>Update Profile</Button>
            </div>
          </form>
        </Card>
      )}

      {tab === 'notifications' && (
        <Card>
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Notification Preferences</h3>
          <div className="space-y-4">
            {[
              { label: 'Follow-up reminders', desc: 'Get notified when follow-ups are due', default: true },
              { label: 'Overdue alerts', desc: 'Alert when follow-ups become overdue', default: true },
              { label: 'New customer notifications', desc: 'Notify when new customers are added', default: true },
              { label: 'Quotation expiry alerts', desc: 'Alert before quotations expire', default: true },
              { label: 'Daily summary', desc: 'Receive a daily summary of activities', default: false },
            ].map(item => (
              <div key={item.label} className="flex items-center justify-between rounded-lg border border-gray-200 p-4">
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{item.label}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{item.desc}</p>
                </div>
                <label className="relative inline-flex cursor-pointer items-center">
                  <input type="checkbox" defaultChecked={item.default} className="peer sr-only" />
                  <div className="h-6 w-11 rounded-full bg-gray-200 peer-checked:bg-blue-600 peer-focus:ring-4 peer-focus:ring-blue-300 after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:border after:border-gray-300 dark:border-gray-600 after:bg-white after:transition-all peer-checked:after:translate-x-full peer-checked:after:border-white" />
                </label>
              </div>
            ))}
          </div>
        </Card>
      )}

      {tab === 'data' && (
        <>
          <Card>
            <h3 className="text-lg font-semibold text-gray-900 mb-6">{t('settings.export_data')}</h3>
            <p className="text-sm text-gray-500 mb-4">Download your business data as CSV files for backup or migration.</p>
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                { table: 'customers', label: 'Customers', desc: 'All customer records' },
                { table: 'quotations', label: 'Quotations', desc: 'All quotation records' },
                { table: 'follow_ups', label: 'Follow-ups', desc: 'All follow-up records' },
                { table: 'activities', label: 'Activity Log', desc: 'All activity history' },
              ].map(item => (
                <button
                  key={item.table}
                  onClick={() => exportData(item.table)}
                  disabled={saving}
                  className="flex items-center gap-3 rounded-lg border border-gray-200 p-4 text-left hover:bg-gray-50 transition-colors disabled:opacity-50"
                >
                  <Download className="h-5 w-5 text-gray-400 shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{item.label}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{item.desc}</p>
                  </div>
                </button>
              ))}
            </div>
          </Card>

          {isOwner && (
            <Card className="border-red-200">
              <h3 className="text-lg font-semibold text-red-900 mb-2">Danger Zone</h3>
              <p className="text-sm text-gray-500 mb-4">These actions are irreversible. Please export your data first.</p>
              <div className="flex items-center gap-3 rounded-lg bg-red-50 dark:bg-red-900/20 p-4">
                <AlertTriangle className="h-5 w-5 text-red-500 shrink-0" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-red-900 dark:text-red-200">Delete Business Account</p>
                  <p className="text-xs text-red-600">This will permanently delete all your data including customers, quotations, and follow-ups.</p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="border-red-300 text-red-600 hover:bg-red-100"
                  onClick={() => {
                    if (confirm('Are you sure you want to delete your business? This action cannot be undone.')) {
                      if (confirm('This will permanently delete ALL your data. Type "DELETE" in the next prompt to confirm.')) {
                        const input = prompt('Type DELETE to confirm:')
                        if (input === 'DELETE') {
                          supabase.from('businesses').delete().eq('id', business.id).then(() => {
                            window.location.href = '/login'
                          })
                        }
                      }
                    }
                  }}
                >
                  {t('settings.delete_account')}
                </Button>
              </div>
            </Card>
          )}
        </>
      )}
    </div>
  )
}
