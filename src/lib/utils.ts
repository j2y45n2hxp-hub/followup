import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(amount: number, currency: string = 'OMR') {
  return new Intl.NumberFormat('en-OM', {
    style: 'currency',
    currency,
    minimumFractionDigits: currency === 'OMR' ? 3 : 2,
  }).format(amount)
}

export function formatDate(date: string | Date) {
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(date))
}

export function formatDateTime(date: string | Date) {
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date))
}

export function getRelativeTime(date: string | Date) {
  const now = new Date()
  const target = new Date(date)
  const diff = target.getTime() - now.getTime()
  const days = Math.floor(Math.abs(diff) / (1000 * 60 * 60 * 24))
  const hours = Math.floor(Math.abs(diff) / (1000 * 60 * 60))

  if (days === 0 && hours < 1) return diff > 0 ? 'Soon' : 'Just now'
  if (days === 0) return diff > 0 ? `In ${hours}h` : `${hours}h ago`
  if (days === 1) return diff > 0 ? 'Tomorrow' : 'Yesterday'
  if (days < 7) return diff > 0 ? `In ${days} days` : `${days} days ago`
  return formatDate(date)
}

export function generateQuotationNumber(prefix: string = 'QT') {
  const date = new Date()
  const y = date.getFullYear().toString().slice(-2)
  const m = (date.getMonth() + 1).toString().padStart(2, '0')
  const rand = Math.floor(Math.random() * 10000).toString().padStart(4, '0')
  return `${prefix}-${y}${m}-${rand}`
}

export function getWhatsAppUrl(phone: string, message?: string) {
  const cleaned = phone.replace(/[^0-9+]/g, '')
  const num = cleaned.startsWith('+') ? cleaned.slice(1) : cleaned
  const base = `https://wa.me/${num}`
  return message ? `${base}?text=${encodeURIComponent(message)}` : base
}

export function getInitials(name: string) {
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
}

export const BUSINESS_CATEGORIES = [
  'Car Repair & Auto Services',
  'AC & HVAC Maintenance',
  'Cleaning Services',
  'Construction & Contracting',
  'Furniture & Interior Design',
  'Electrical Services',
  'Plumbing Services',
  'IT & Technology Services',
  'Marketing & Advertising',
  'Real Estate',
  'Health & Beauty',
  'Food & Catering',
  'Education & Training',
  'Other',
] as const

export const GCC_COUNTRIES = [
  { code: 'OM', name: 'Oman', currency: 'OMR', timezone: 'Asia/Muscat', phone: '+968' },
  { code: 'AE', name: 'United Arab Emirates', currency: 'AED', timezone: 'Asia/Dubai', phone: '+971' },
  { code: 'SA', name: 'Saudi Arabia', currency: 'SAR', timezone: 'Asia/Riyadh', phone: '+966' },
  { code: 'QA', name: 'Qatar', currency: 'QAR', timezone: 'Asia/Qatar', phone: '+974' },
  { code: 'BH', name: 'Bahrain', currency: 'BHD', timezone: 'Asia/Bahrain', phone: '+973' },
  { code: 'KW', name: 'Kuwait', currency: 'KWD', timezone: 'Asia/Kuwait', phone: '+965' },
] as const

export const SUBSCRIPTION_PLANS = {
  starter: {
    name: 'Starter',
    price: 3,
    currency: 'OMR',
    customerLimit: 50,
    features: [
      'Up to 50 active customers',
      'Customer management',
      'Basic reminders',
      'WhatsApp links',
      'Basic dashboard',
    ],
  },
  business: {
    name: 'Business',
    price: 7,
    currency: 'OMR',
    customerLimit: 300,
    features: [
      'Up to 300 active customers',
      'Everything in Starter',
      'Quotation management',
      'Sales pipeline',
      'Advanced analytics',
      'Custom templates',
    ],
  },
  pro: {
    name: 'Pro',
    price: 15,
    currency: 'OMR',
    customerLimit: -1,
    features: [
      'Unlimited customers',
      'Everything in Business',
      'Team management',
      'Advanced reporting',
      'Priority support',
    ],
  },
} as const

export const CUSTOMER_SOURCES: { value: string; label: string }[] = [
  { value: 'whatsapp', label: 'WhatsApp' },
  { value: 'instagram', label: 'Instagram' },
  { value: 'website', label: 'Website' },
  { value: 'phone', label: 'Phone' },
  { value: 'referral', label: 'Referral' },
  { value: 'walk_in', label: 'Walk-in' },
  { value: 'other', label: 'Other' },
]

export function sanitizeInput(value: string): string {
  return value.trim().replace(/<[^>]*>/g, '')
}

export function validatePhone(phone: string): boolean {
  if (!phone) return true
  const cleaned = phone.replace(/[\s\-()]/g, '')
  return /^\+?[0-9]{7,15}$/.test(cleaned)
}

export function validateEmail(email: string): boolean {
  if (!email) return true
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

export function exportToCsv(filename: string, rows: Record<string, unknown>[], columns?: { key: string; label: string }[]) {
  if (rows.length === 0) return
  const cols = columns || Object.keys(rows[0]).map(k => ({ key: k, label: k }))
  const header = cols.map(c => `"${c.label}"`).join(',')
  const body = rows.map(row =>
    cols.map(c => {
      const val = row[c.key]
      const str = val == null ? '' : String(val)
      return `"${str.replace(/"/g, '""')}"`
    }).join(',')
  ).join('\n')
  const blob = new Blob([header + '\n' + body], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export const PIPELINE_STAGES: { value: string; label: string; color: string }[] = [
  { value: 'new', label: 'New', color: '#2563EB' },
  { value: 'contacted', label: 'Contacted', color: '#7C3AED' },
  { value: 'quoted', label: 'Quoted', color: '#F59E0B' },
  { value: 'follow_up', label: 'Follow Up', color: '#EA580C' },
  { value: 'won', label: 'Won', color: '#16A34A' },
  { value: 'lost', label: 'Lost', color: '#DC2626' },
]
