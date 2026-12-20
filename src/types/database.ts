export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type CustomerStatus = 'new' | 'contacted' | 'quoted' | 'follow_up' | 'won' | 'lost'
export type CustomerSource = 'whatsapp' | 'instagram' | 'website' | 'phone' | 'referral' | 'walk_in' | 'other'
export type QuotationStatus = 'draft' | 'sent' | 'accepted' | 'rejected' | 'expired'
export type FollowUpCategory = 'first_contact' | 'quotation_follow_up' | 'payment_reminder' | 'service_reminder' | 'general'
export type FollowUpStatus = 'pending' | 'completed' | 'cancelled' | 'rescheduled'
export type MemberRole = 'owner' | 'admin' | 'employee'
export type SubscriptionPlan = 'starter' | 'business' | 'pro'
export type SubscriptionStatus = 'active' | 'cancelled' | 'past_due' | 'trialing'
export type NotificationType = 'follow_up_due' | 'follow_up_overdue' | 'new_customer' | 'quotation_expiring' | 'team_assignment'

export interface Profile {
  id: string
  email: string
  full_name: string
  phone: string | null
  avatar_url: string | null
  created_at: string
  updated_at: string
}

export interface Business {
  id: string
  name: string
  category: string
  country: string
  currency: string
  timezone: string
  phone: string | null
  logo_url: string | null
  employee_count: number
  objective: string | null
  created_at: string
  updated_at: string
}

export interface BusinessMember {
  id: string
  business_id: string
  user_id: string
  role: MemberRole
  created_at: string
  profile?: Profile
}

export interface Customer {
  id: string
  business_id: string
  name: string
  phone: string | null
  email: string | null
  company: string | null
  service_requested: string | null
  source: CustomerSource
  status: CustomerStatus
  estimated_value: number
  assigned_to: string | null
  last_contact: string | null
  next_follow_up: string | null
  notes: string | null
  created_at: string
  updated_at: string
  assigned_member?: BusinessMember & { profile: Profile }
}

export interface Quotation {
  id: string
  business_id: string
  customer_id: string
  quotation_number: string
  description: string | null
  amount: number
  currency: string
  status: QuotationStatus
  expiration_date: string | null
  assigned_to: string | null
  created_at: string
  updated_at: string
  customer?: Customer
}

export interface FollowUp {
  id: string
  business_id: string
  customer_id: string
  quotation_id: string | null
  category: FollowUpCategory
  description: string | null
  due_date: string
  due_time: string | null
  status: FollowUpStatus
  assigned_to: string | null
  completed_at: string | null
  created_at: string
  updated_at: string
  customer?: Customer
  quotation?: Quotation
}

export interface Activity {
  id: string
  business_id: string
  customer_id: string | null
  user_id: string
  action: string
  description: string | null
  metadata: Json
  created_at: string
  profile?: Profile
}

export interface Notification {
  id: string
  business_id: string
  user_id: string
  type: NotificationType
  title: string
  message: string
  read: boolean
  metadata: Json
  created_at: string
}

export interface MessageTemplate {
  id: string
  business_id: string
  name: string
  content: string
  category: string
  language: string
  created_at: string
  updated_at: string
}

export interface Subscription {
  id: string
  business_id: string
  plan: SubscriptionPlan
  status: SubscriptionStatus
  current_period_start: string
  current_period_end: string
  customer_limit: number
  created_at: string
  updated_at: string
}
