'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { useBusiness } from '@/hooks/use-business'
import { Search, Users, FileText, Clock, X } from 'lucide-react'

interface SearchResult {
  id: string
  type: 'customer' | 'quotation' | 'follow_up'
  title: string
  subtitle: string
  href: string
}

export function SearchCommand() {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [selectedIndex, setSelectedIndex] = useState(0)
  const { business } = useBusiness()
  const router = useRouter()
  const supabase = useMemo(() => createClient(), [])

  useEffect(() => {
    function handleKeydown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setOpen(prev => !prev)
      }
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', handleKeydown)
    return () => window.removeEventListener('keydown', handleKeydown)
  }, [])

  const search = useCallback(async (q: string) => {
    if (!q.trim() || !business) { setResults([]); return }

    const [{ data: customers }, { data: quotations }] = await Promise.all([
      supabase.from('customers').select('id, name, phone, status').eq('business_id', business.id).ilike('name', `%${q}%`).limit(5),
      supabase.from('quotations').select('id, quotation_number, description, amount, customer:customers(name)').eq('business_id', business.id).or(`quotation_number.ilike.%${q}%,description.ilike.%${q}%`).limit(5),
    ])

    const items: SearchResult[] = []

    if (customers) {
      for (const c of customers) {
        items.push({
          id: c.id,
          type: 'customer',
          title: c.name,
          subtitle: `${c.status} · ${c.phone || 'No phone'}`,
          href: `/customers/${c.id}`,
        })
      }
    }

    if (quotations) {
      for (const q of quotations) {
        items.push({
          id: q.id,
          type: 'quotation',
          title: q.quotation_number,
          subtitle: `${(q.customer as unknown as { name: string })?.name || ''} · ${q.amount} OMR`,
          href: `/quotations`,
        })
      }
    }

    setResults(items)
    setSelectedIndex(0)
  }, [business, supabase])

  useEffect(() => {
    const timer = setTimeout(() => search(query), 200)
    return () => clearTimeout(timer)
  }, [query, search])

  function handleSelect(result: SearchResult) {
    setOpen(false)
    setQuery('')
    router.push(result.href)
  }

  function handleKeydown(e: React.KeyboardEvent) {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setSelectedIndex(i => Math.min(i + 1, results.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setSelectedIndex(i => Math.max(i - 1, 0))
    } else if (e.key === 'Enter' && results[selectedIndex]) {
      handleSelect(results[selectedIndex])
    }
  }

  const icons = {
    customer: <Users className="h-4 w-4 text-blue-500" />,
    quotation: <FileText className="h-4 w-4 text-purple-500" />,
    follow_up: <Clock className="h-4 w-4 text-amber-500" />,
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[20vh]">
      <div className="fixed inset-0 bg-black/50" onClick={() => setOpen(false)} />
      <div className="relative w-full max-w-lg rounded-xl bg-white shadow-2xl dark:bg-gray-800">
        <div className="flex items-center gap-3 border-b border-gray-200 px-4 dark:border-gray-700">
          <Search className="h-5 w-5 text-gray-400 shrink-0 dark:text-gray-500" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={handleKeydown}
            placeholder="Search customers, quotations..."
            className="flex-1 bg-transparent py-4 text-sm outline-none placeholder:text-gray-400 dark:text-gray-100 dark:placeholder:text-gray-500"
          />
          <kbd className="hidden sm:inline-flex h-5 items-center rounded border border-gray-200 bg-gray-50 px-1.5 text-[10px] font-medium text-gray-400 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-500">
            ESC
          </kbd>
        </div>

        {results.length > 0 && (
          <div className="max-h-72 overflow-y-auto p-2">
            {results.map((r, i) => (
              <button
                key={`${r.type}-${r.id}`}
                onClick={() => handleSelect(r)}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors ${
                  i === selectedIndex ? 'bg-blue-50 text-blue-900 dark:bg-blue-900/30 dark:text-blue-300' : 'text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-700'
                }`}
              >
                {icons[r.type]}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{r.title}</p>
                  <p className="text-xs text-gray-500 truncate dark:text-gray-400">{r.subtitle}</p>
                </div>
                <span className="text-xs text-gray-400 capitalize dark:text-gray-500">{r.type.replace('_', ' ')}</span>
              </button>
            ))}
          </div>
        )}

        {query && results.length === 0 && (
          <div className="p-8 text-center text-sm text-gray-500 dark:text-gray-400">
            No results found for &ldquo;{query}&rdquo;
          </div>
        )}

        {!query && (
          <div className="p-4 text-center text-sm text-gray-400 dark:text-gray-500">
            Start typing to search...
          </div>
        )}
      </div>
    </div>
  )
}

export function SearchTrigger() {
  return (
    <button
      onClick={() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', metaKey: true }))}
      className="hidden sm:flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-3 py-1.5 text-sm text-gray-500 hover:bg-gray-100 transition-colors dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-gray-700"
    >
      <Search className="h-4 w-4" />
      <span>Search...</span>
      <kbd className="ml-2 inline-flex h-5 items-center rounded border border-gray-200 bg-white px-1.5 text-[10px] font-medium text-gray-400 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-500">
        Ctrl+K
      </kbd>
    </button>
  )
}
