'use client'

import { useCallback, useEffect, useState, useRef } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { BusinessContext } from '@/hooks/use-business'
import type { Business, BusinessMember, Profile, Subscription } from '@/types/database'

export function BusinessProvider({ children }: { children: React.ReactNode }) {
  const [business, setBusiness] = useState<Business | null>(null)
  const [member, setMember] = useState<BusinessMember | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [subscription, setSubscription] = useState<Subscription | null>(null)
  const [members, setMembers] = useState<BusinessMember[]>([])
  const [loading, setLoading] = useState(true)
  const router = useRouter()
  const pathname = usePathname()
  const initialized = useRef(false)
  const supabase = createClient()

  const refresh = useCallback(async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push('/login')
        return
      }

      const { data: profileData } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single()

      if (profileData) setProfile(profileData as Profile)

      const { data: memberData, error: memberError } = await supabase
        .from('business_members')
        .select('*')
        .eq('user_id', user.id)
        .limit(1)
        .maybeSingle()

      if (!memberData) {
        if (pathname !== '/onboarding') {
          router.push('/onboarding')
        }
        setLoading(false)
        return
      }

      const { data: bizData } = await supabase
        .from('businesses')
        .select('*')
        .eq('id', memberData.business_id)
        .single()

      if (bizData) setBusiness(bizData as Business)
      setMember(memberData as BusinessMember)

      const { data: subData } = await supabase
        .from('subscriptions')
        .select('*')
        .eq('business_id', memberData.business_id)
        .single()
      if (subData) setSubscription(subData as Subscription)

      const { data: membersData } = await supabase
        .from('business_members')
        .select('*, profile:profiles(full_name, email, phone, avatar_url)')
        .eq('business_id', memberData.business_id)
      if (membersData) setMembers(membersData as unknown as BusinessMember[])
    } catch (err) {
      console.error('BusinessProvider error:', err)
    } finally {
      setLoading(false)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (!initialized.current) {
      initialized.current = true
      refresh()
    }
  }, [refresh])

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-50 dark:bg-slate-950">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-gray-300 border-t-blue-600 dark:border-gray-600 dark:border-t-blue-400" />
          <p className="text-sm text-gray-500 dark:text-gray-400">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <BusinessContext.Provider
      value={{
        business,
        member,
        profile,
        subscription,
        members,
        isOwner: member?.role === 'owner',
        isAdmin: member?.role === 'owner' || member?.role === 'admin',
        refresh,
      }}
    >
      {children}
    </BusinessContext.Provider>
  )
}
