import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import { ThemeProvider } from '@/components/theme-provider'
import { LocaleProvider } from '@/components/locale-provider'
import './globals.css'

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
})

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
})

export const metadata: Metadata = {
  title: 'FollowUp — Never Lose a Customer Again',
  description: 'Manage enquiries, track quotations, and turn more conversations into paying customers — all from one simple dashboard. Built for service businesses in Oman & GCC.',
  keywords: ['follow up', 'customer management', 'quotation tracking', 'CRM', 'WhatsApp', 'Oman', 'GCC', 'small business'],
  openGraph: {
    title: 'FollowUp — Never Lose a Customer Again',
    description: 'Stop losing customers because you forgot to follow up. Manage enquiries, track quotations, and close more deals.',
    type: 'website',
  },
  robots: { index: true, follow: true },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full`} suppressHydrationWarning>
      <body className="min-h-full antialiased">
        <ThemeProvider><LocaleProvider>{children}</LocaleProvider></ThemeProvider>
      </body>
    </html>
  )
}
