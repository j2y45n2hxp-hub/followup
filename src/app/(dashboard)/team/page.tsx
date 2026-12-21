'use client'

import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useBusiness } from '@/hooks/use-business'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Modal } from '@/components/ui/modal'
import { Badge } from '@/components/ui/badge'
import { getInitials, formatDate, validateEmail, sanitizeInput } from '@/lib/utils'
import { UserPlus, Trash2, Crown, Mail, Clock, X } from 'lucide-react'
import { useLocale } from '@/components/locale-provider'

interface Invitation {
  id: string
  email: string
  role: string
  status: string
  created_at: string
  expires_at: string
}

export default function TeamPage() {
  const { business, members, isOwner, refresh } = useBusiness()
  const { t } = useLocale()
  const [showInvite, setShowInvite] = useState(false)
  const [inviteEmail, setInviteEmail] = useState('')
  const [inviteRole, setInviteRole] = useState('employee')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState<'success' | 'error'>('success')
  const [invitations, setInvitations] = useState<Invitation[]>([])
  const supabase = createClient()

  const loadInvitations = useCallback(async () => {
    const { data } = await supabase
      .from('team_invitations')
      .select('*')
      .eq('business_id', business.id)
      .eq('status', 'pending')
      .order('created_at', { ascending: false })
    setInvitations((data || []) as Invitation[])
  }, [business.id, supabase])

  useEffect(() => {
    loadInvitations()
  }, [loadInvitations])

  async function handleInvite(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setMessage('')

    const email = sanitizeInput(inviteEmail).toLowerCase()
    if (!validateEmail(email)) {
      setMessage('Please enter a valid email address')
      setMessageType('error')
      setLoading(false)
      return
    }

    const existing = invitations.find(i => i.email === email)
    if (existing) {
      setMessage('An invitation has already been sent to this email')
      setMessageType('error')
      setLoading(false)
      return
    }

    const { data: user } = await supabase.auth.getUser()
    const { error } = await supabase.from('team_invitations').insert({
      business_id: business.id,
      email,
      role: inviteRole,
      invited_by: user.user!.id,
    })

    if (error) {
      setMessage('Failed to send invitation. Please try again.')
      setMessageType('error')
    } else {
      setMessage(`Invitation sent to ${email}. They can join by registering with this email.`)
      setMessageType('success')
      setInviteEmail('')
      loadInvitations()
    }
    setLoading(false)
  }

  async function cancelInvitation(id: string) {
    await supabase.from('team_invitations').delete().eq('id', id)
    loadInvitations()
  }

  async function removeMember(memberId: string) {
    if (!confirm('Remove this team member?')) return
    await supabase.from('business_members').delete().eq('id', memberId)
    refresh()
  }

  async function updateRole(memberId: string, role: string) {
    await supabase.from('business_members').update({ role }).eq('id', memberId)
    refresh()
  }

  const roleColors: Record<string, 'purple' | 'blue' | 'default'> = {
    owner: 'purple',
    admin: 'blue',
    employee: 'default',
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{t('team.title')}</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">{members.length} team member{members.length !== 1 ? 's' : ''}</p>
        </div>
        {isOwner && (
          <Button onClick={() => { setShowInvite(true); setMessage('') }}>
            <UserPlus className="h-4 w-4" /> {t('team.invite')}
          </Button>
        )}
      </div>

      <Card padding={false}>
        <div className="divide-y divide-gray-100 dark:divide-gray-700">
          {members.map(m => {
            const profile = (m as any).profiles || (m as any).profile
            return (
              <div key={m.id} className="flex items-center justify-between p-4">
                <div className="flex items-center gap-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 text-sm font-medium text-gray-600 dark:text-gray-400">
                    {profile?.full_name ? getInitials(profile.full_name) : '?'}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{profile?.full_name || 'Unknown'}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{profile?.email || ''}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant={roleColors[m.role]}>
                    {m.role === 'owner' && <Crown className="mr-1 h-3 w-3" />}
                    {m.role.charAt(0).toUpperCase() + m.role.slice(1)}
                  </Badge>
                  {isOwner && m.role !== 'owner' && (
                    <div className="flex gap-1">
                      <select
                        value={m.role}
                        onChange={(e) => updateRole(m.id, e.target.value)}
                        className="rounded border border-gray-200 px-2 py-1 text-xs"
                      >
                        <option value="admin">Admin</option>
                        <option value="employee">Employee</option>
                      </select>
                      <button
                        onClick={() => removeMember(m.id)}
                        className="rounded-lg p-1.5 text-gray-400 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </Card>

      {isOwner && invitations.length > 0 && (
        <Card>
          <h3 className="text-sm font-semibold text-gray-900 uppercase mb-4 flex items-center gap-2">
            <Mail className="h-4 w-4" /> Pending Invitations
          </h3>
          <div className="space-y-3">
            {invitations.map(inv => (
              <div key={inv.id} className="flex items-center justify-between rounded-lg border border-gray-100 bg-gray-50 p-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-50 dark:bg-blue-900/20 text-blue-600">
                    <Mail className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{inv.email}</p>
                    <p className="text-xs text-gray-500 flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      Invited {formatDate(inv.created_at)} · {inv.role}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => cancelInvitation(inv.id)}
                  className="rounded-lg p-1.5 text-gray-400 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600"
                  title="Cancel invitation"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </Card>
      )}

      <Card>
        <h3 className="text-sm font-semibold text-gray-900 uppercase mb-4">Role Permissions</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b">
                <th className="py-2 text-left text-gray-500 font-medium">Permission</th>
                <th className="py-2 text-center text-gray-500 font-medium">Owner</th>
                <th className="py-2 text-center text-gray-500 font-medium">Admin</th>
                <th className="py-2 text-center text-gray-500 font-medium">Employee</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {[
                { perm: 'View customers', owner: true, admin: true, employee: true },
                { perm: 'Create/edit customers', owner: true, admin: true, employee: true },
                { perm: 'Delete customers', owner: true, admin: true, employee: false },
                { perm: 'Manage quotations', owner: true, admin: true, employee: true },
                { perm: 'View analytics', owner: true, admin: true, employee: false },
                { perm: 'Team management', owner: true, admin: false, employee: false },
                { perm: 'Billing & subscription', owner: true, admin: false, employee: false },
                { perm: 'Business settings', owner: true, admin: false, employee: false },
              ].map(row => (
                <tr key={row.perm}>
                  <td className="py-2 text-gray-700 dark:text-gray-300">{row.perm}</td>
                  {[row.owner, row.admin, row.employee].map((v, i) => (
                    <td key={i} className="py-2 text-center">
                      {v ? '✓' : '—'}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={showInvite} onClose={() => setShowInvite(false)} title="Invite Team Member">
        <form onSubmit={handleInvite} className="space-y-4">
          <Input
            id="invite_email"
            type="email"
            label="Email Address"
            placeholder="colleague@example.com"
            value={inviteEmail}
            onChange={(e) => setInviteEmail(e.target.value)}
            required
          />
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Role</label>
            <select
              value={inviteRole}
              onChange={(e) => setInviteRole(e.target.value)}
              className="block w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white px-3.5 py-2.5 text-sm"
            >
              <option value="admin">Admin</option>
              <option value="employee">Employee</option>
            </select>
          </div>
          {message && (
            <div className={`rounded-lg p-3 text-sm ${messageType === 'error' ? 'bg-red-50 dark:bg-red-900/20 border border-red-200 text-red-700 dark:text-red-400' : 'bg-green-50 dark:bg-green-900/20 border border-green-200 text-green-700 dark:text-green-400'}`}>
              {message}
            </div>
          )}
          <div className="flex justify-end gap-3 pt-4 border-t dark:border-gray-700">
            <Button type="button" variant="outline" onClick={() => setShowInvite(false)}>Cancel</Button>
            <Button type="submit" loading={loading}>Send Invitation</Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
