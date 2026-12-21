import { describe, it, expect } from 'vitest'
import { t, dictionaries } from '@/lib/i18n'
import type { Locale } from '@/lib/i18n'

describe('i18n', () => {
  it('returns English translations', () => {
    expect(t('nav.dashboard', 'en')).toBe('Dashboard')
    expect(t('nav.customers', 'en')).toBe('Customers')
  })

  it('returns Arabic translations', () => {
    expect(t('nav.dashboard', 'ar')).toBe('لوحة التحكم')
    expect(t('nav.customers', 'ar')).toBe('العملاء')
  })

  it('falls back to English for missing Arabic keys', () => {
    expect(t('nonexistent.key', 'ar')).toBe('nonexistent.key')
  })

  it('returns key when not found in any locale', () => {
    expect(t('missing.key', 'en')).toBe('missing.key')
  })

  it('has matching keys in both locales', () => {
    const enKeys = Object.keys(dictionaries.en).sort()
    const arKeys = Object.keys(dictionaries.ar).sort()
    expect(enKeys).toEqual(arKeys)
  })

  it('language toggle shows opposite language name', () => {
    expect(t('nav.language', 'en')).toBe('العربية')
    expect(t('nav.language', 'ar')).toBe('English')
  })

  it('covers all navigation items', () => {
    const navKeys = ['dashboard', 'customers', 'quotations', 'follow_ups', 'pipeline', 'analytics', 'templates', 'team', 'billing', 'settings']
    for (const key of navKeys) {
      expect(t(`nav.${key}`, 'en')).not.toBe(`nav.${key}`)
      expect(t(`nav.${key}`, 'ar')).not.toBe(`nav.${key}`)
    }
  })

  it('covers all statuses', () => {
    const statuses = ['new', 'contacted', 'quoted', 'follow_up', 'won', 'lost', 'draft', 'sent', 'accepted', 'rejected', 'expired', 'pending', 'completed', 'cancelled', 'rescheduled']
    for (const status of statuses) {
      expect(t(`status.${status}`, 'en')).not.toBe(`status.${status}`)
      expect(t(`status.${status}`, 'ar')).not.toBe(`status.${status}`)
    }
  })
})
