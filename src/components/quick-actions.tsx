'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Plus, Users, FileText, Clock, X, MessageSquare } from 'lucide-react'

const actions = [
  { href: '/customers?action=new', label: 'New Customer', icon: <Users className="h-4 w-4" />, color: 'bg-blue-500 hover:bg-blue-600' },
  { href: '/quotations?action=new', label: 'New Quotation', icon: <FileText className="h-4 w-4" />, color: 'bg-purple-500 hover:bg-purple-600' },
  { href: '/follow-ups?action=new', label: 'Schedule Follow-up', icon: <Clock className="h-4 w-4" />, color: 'bg-amber-500 hover:bg-amber-600' },
  { href: '/templates', label: 'WhatsApp Templates', icon: <MessageSquare className="h-4 w-4" />, color: 'bg-green-500 hover:bg-green-600' },
]

export function QuickActions() {
  const [open, setOpen] = useState(false)

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-2">
      {open && (
        <div className="mb-2 flex flex-col gap-2">
          {actions.map(a => (
            <Link
              key={a.href}
              href={a.href}
              onClick={() => setOpen(false)}
              className={`flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium text-white shadow-lg transition-all ${a.color}`}
            >
              {a.icon}
              {a.label}
            </Link>
          ))}
        </div>
      )}
      <button
        onClick={() => setOpen(!open)}
        className={`flex h-14 w-14 items-center justify-center rounded-full shadow-lg transition-all ${
          open ? 'bg-gray-800 rotate-45 dark:bg-gray-600' : 'bg-blue-600 hover:bg-blue-700'
        } text-white`}
      >
        {open ? <X className="h-6 w-6" /> : <Plus className="h-6 w-6" />}
      </button>
    </div>
  )
}
