'use client'

import { createContext, useContext } from 'react'
import type { Business, BusinessMember, Profile, Subscription } from '@/types/database'

interface BusinessContextType {
  business: Business | null
  member: BusinessMember | null
  profile: Profile | null
  subscription: Subscription | null
  members: BusinessMember[]
  isOwner: boolean
  isAdmin: boolean
  refresh: () => Promise<void>
}

export const BusinessContext = createContext<BusinessContextType>({
  business: null,
  member: null,
  profile: null,
  subscription: null,
  members: [],
  isOwner: false,
  isAdmin: false,
  refresh: async () => {},
})

export function useBusiness() {
  const ctx = useContext(BusinessContext)
  if (!ctx.business) {
    throw new Error('useBusiness must be used within a BusinessProvider with an active business')
  }
  return ctx as BusinessContextType & { business: Business; member: BusinessMember; profile: Profile }
}

export function useBusinessOptional() {
  return useContext(BusinessContext)
}
