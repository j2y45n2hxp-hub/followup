import { describe, it, expect } from 'vitest'
import {
  cn,
  formatCurrency,
  formatDate,
  generateQuotationNumber,
  getWhatsAppUrl,
  getInitials,
  sanitizeInput,
  validatePhone,
  validateEmail,
  getRelativeTime,
  SUBSCRIPTION_PLANS,
  GCC_COUNTRIES,
  PIPELINE_STAGES,
} from '@/lib/utils'

describe('cn', () => {
  it('merges class names', () => {
    expect(cn('foo', 'bar')).toBe('foo bar')
  })
  it('handles conditional classes', () => {
    expect(cn('base', false && 'hidden', 'visible')).toBe('base visible')
  })
  it('merges tailwind conflicts', () => {
    expect(cn('px-4', 'px-6')).toBe('px-6')
  })
})

describe('formatCurrency', () => {
  it('formats OMR with 3 decimal places', () => {
    const result = formatCurrency(100, 'OMR')
    expect(result).toContain('100')
    expect(result).toMatch(/OMR|ر\.ع\./)
  })
  it('formats USD with 2 decimal places', () => {
    const result = formatCurrency(99.99, 'USD')
    expect(result).toContain('99.99')
  })
  it('defaults to OMR', () => {
    const result = formatCurrency(50)
    expect(result).toContain('50')
  })
})

describe('formatDate', () => {
  it('formats a date string', () => {
    const result = formatDate('2024-06-15T10:00:00Z')
    expect(result).toContain('15')
    expect(result).toContain('Jun')
    expect(result).toContain('2024')
  })
  it('formats a Date object', () => {
    const result = formatDate(new Date('2024-01-01'))
    expect(result).toContain('2024')
  })
})

describe('generateQuotationNumber', () => {
  it('generates a quotation number with default prefix', () => {
    const num = generateQuotationNumber()
    expect(num).toMatch(/^QT-\d{4}-\d{4}$/)
  })
  it('uses custom prefix', () => {
    const num = generateQuotationNumber('INV')
    expect(num).toMatch(/^INV-\d{4}-\d{4}$/)
  })
})

describe('getWhatsAppUrl', () => {
  it('creates basic WhatsApp URL', () => {
    expect(getWhatsAppUrl('+96812345678')).toBe('https://wa.me/96812345678')
  })
  it('strips non-numeric characters', () => {
    expect(getWhatsAppUrl('+968-1234-5678')).toBe('https://wa.me/96812345678')
  })
  it('appends message', () => {
    const url = getWhatsAppUrl('+96812345678', 'Hello!')
    expect(url).toBe('https://wa.me/96812345678?text=Hello!')
  })
  it('encodes message', () => {
    const url = getWhatsAppUrl('+96812345678', 'Hello World')
    expect(url).toContain('text=Hello%20World')
  })
})

describe('getInitials', () => {
  it('gets initials from full name', () => {
    expect(getInitials('John Doe')).toBe('JD')
  })
  it('handles single name', () => {
    expect(getInitials('John')).toBe('J')
  })
  it('limits to 2 characters', () => {
    expect(getInitials('John Michael Doe')).toBe('JM')
  })
})

describe('sanitizeInput', () => {
  it('trims whitespace', () => {
    expect(sanitizeInput('  hello  ')).toBe('hello')
  })
  it('strips HTML tags', () => {
    expect(sanitizeInput('<b>bold</b>')).toBe('bold')
  })
  it('strips script tags', () => {
    expect(sanitizeInput('<script>alert("xss")</script>')).toBe('alert("xss")')
  })
})

describe('validatePhone', () => {
  it('accepts valid phone numbers', () => {
    expect(validatePhone('+96812345678')).toBe(true)
    expect(validatePhone('96812345678')).toBe(true)
    expect(validatePhone('+968 1234 5678')).toBe(true)
  })
  it('rejects short numbers', () => {
    expect(validatePhone('12345')).toBe(false)
  })
  it('accepts empty (optional)', () => {
    expect(validatePhone('')).toBe(true)
  })
  it('rejects letters', () => {
    expect(validatePhone('abc12345678')).toBe(false)
  })
})

describe('validateEmail', () => {
  it('accepts valid emails', () => {
    expect(validateEmail('test@example.com')).toBe(true)
    expect(validateEmail('user.name@domain.co')).toBe(true)
  })
  it('rejects invalid emails', () => {
    expect(validateEmail('not-an-email')).toBe(false)
    expect(validateEmail('@domain.com')).toBe(false)
  })
  it('accepts empty (optional)', () => {
    expect(validateEmail('')).toBe(true)
  })
})

describe('getRelativeTime', () => {
  it('shows "Yesterday" for one day ago', () => {
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000 - 60000)
    expect(getRelativeTime(yesterday)).toBe('Yesterday')
  })
  it('shows "Tomorrow" for one day ahead', () => {
    const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000 + 60000)
    expect(getRelativeTime(tomorrow)).toBe('Tomorrow')
  })
})

describe('constants', () => {
  it('SUBSCRIPTION_PLANS has 3 plans', () => {
    expect(Object.keys(SUBSCRIPTION_PLANS)).toHaveLength(3)
    expect(SUBSCRIPTION_PLANS.starter.price).toBe(3)
    expect(SUBSCRIPTION_PLANS.business.price).toBe(7)
    expect(SUBSCRIPTION_PLANS.pro.price).toBe(15)
  })
  it('GCC_COUNTRIES has 6 countries', () => {
    expect(GCC_COUNTRIES).toHaveLength(6)
    expect(GCC_COUNTRIES[0].code).toBe('OM')
  })
  it('PIPELINE_STAGES has correct stages', () => {
    expect(PIPELINE_STAGES).toHaveLength(6)
    expect(PIPELINE_STAGES.map(s => s.value)).toEqual([
      'new', 'contacted', 'quoted', 'follow_up', 'won', 'lost',
    ])
  })
})
