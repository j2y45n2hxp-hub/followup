import { cn } from '@/lib/utils'

interface BadgeProps {
  children: React.ReactNode
  variant?: 'default' | 'blue' | 'green' | 'amber' | 'red' | 'purple' | 'gray'
  className?: string
}

const variantClasses = {
  default: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300',
  blue: 'bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  green: 'bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  amber: 'bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  red: 'bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  purple: 'bg-purple-50 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
  gray: 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400',
}

export function Badge({ children, variant = 'default', className }: BadgeProps) {
  return (
    <span className={cn(
      'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
      variantClasses[variant],
      className
    )}>
      {children}
    </span>
  )
}

export function StatusBadge({ status }: { status: string }) {
  const config: Record<string, { label: string; variant: BadgeProps['variant'] }> = {
    new: { label: 'New', variant: 'blue' },
    contacted: { label: 'Contacted', variant: 'purple' },
    quoted: { label: 'Quoted', variant: 'amber' },
    follow_up: { label: 'Follow Up', variant: 'amber' },
    won: { label: 'Won', variant: 'green' },
    lost: { label: 'Lost', variant: 'red' },
    draft: { label: 'Draft', variant: 'gray' },
    sent: { label: 'Sent', variant: 'blue' },
    accepted: { label: 'Accepted', variant: 'green' },
    rejected: { label: 'Rejected', variant: 'red' },
    expired: { label: 'Expired', variant: 'gray' },
    pending: { label: 'Pending', variant: 'amber' },
    completed: { label: 'Completed', variant: 'green' },
    cancelled: { label: 'Cancelled', variant: 'gray' },
    rescheduled: { label: 'Rescheduled', variant: 'blue' },
    active: { label: 'Active', variant: 'green' },
    trialing: { label: 'Trial', variant: 'blue' },
    past_due: { label: 'Past Due', variant: 'red' },
  }
  const c = config[status] || { label: status, variant: 'default' as const }
  return <Badge variant={c.variant}>{c.label}</Badge>
}
