'use client'

import { useState } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import {
  ArrowRight, Bell, BarChart3, Users, FileText, MessageSquare,
  CheckCircle2, Clock, TrendingUp, Zap, ChevronDown,
  Menu, X, Phone, Target
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { SUBSCRIPTION_PLANS } from '@/lib/utils'

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
}

const stagger = {
  visible: { transition: { staggerChildren: 0.1 } },
}

function Navbar() {
  const [open, setOpen] = useState(false)
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-gray-200/60 bg-white/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600">
            <Bell className="h-4 w-4 text-white" />
          </div>
          <span className="text-xl font-bold text-gray-900 dark:text-gray-100">FollowUp</span>
        </Link>
        <div className="hidden items-center gap-8 md:flex">
          <a href="#features" className="text-sm font-medium text-gray-600 hover:text-gray-900 dark:text-gray-100">Features</a>
          <a href="#how-it-works" className="text-sm font-medium text-gray-600 hover:text-gray-900 dark:text-gray-100">How It Works</a>
          <a href="#pricing" className="text-sm font-medium text-gray-600 hover:text-gray-900 dark:text-gray-100">Pricing</a>
          <a href="#faq" className="text-sm font-medium text-gray-600 hover:text-gray-900 dark:text-gray-100">FAQ</a>
        </div>
        <div className="hidden items-center gap-3 md:flex">
          <Link href="/login">
            <Button variant="ghost">Log In</Button>
          </Link>
          <Link href="/register">
            <Button>Start Free <ArrowRight className="h-4 w-4" /></Button>
          </Link>
        </div>
        <button className="md:hidden" onClick={() => setOpen(!open)}>
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>
      {open && (
        <div className="border-t border-gray-100 bg-white px-6 py-4 md:hidden">
          <div className="flex flex-col gap-4">
            <a href="#features" className="text-sm font-medium text-gray-600 dark:text-gray-400" onClick={() => setOpen(false)}>Features</a>
            <a href="#how-it-works" className="text-sm font-medium text-gray-600 dark:text-gray-400" onClick={() => setOpen(false)}>How It Works</a>
            <a href="#pricing" className="text-sm font-medium text-gray-600 dark:text-gray-400" onClick={() => setOpen(false)}>Pricing</a>
            <a href="#faq" className="text-sm font-medium text-gray-600 dark:text-gray-400" onClick={() => setOpen(false)}>FAQ</a>
            <div className="flex gap-3 pt-2">
              <Link href="/login" className="flex-1"><Button variant="outline" className="w-full">Log In</Button></Link>
              <Link href="/register" className="flex-1"><Button className="w-full">Start Free</Button></Link>
            </div>
          </div>
        </div>
      )}
    </nav>
  )
}

function HeroSection() {
  return (
    <section className="relative overflow-hidden pt-32 pb-20 md:pt-40 md:pb-32">
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 h-[600px] w-[600px] rounded-full bg-blue-100/50 blur-3xl" />
      </div>
      <div className="mx-auto max-w-7xl px-6">
        <motion.div className="mx-auto max-w-3xl text-center" initial="hidden" animate="visible" variants={stagger}>
          <motion.div variants={fadeUp} className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 dark:bg-blue-900/20 px-4 py-1.5 text-sm font-medium text-blue-700 dark:text-blue-400">
            <Zap className="h-4 w-4" /> Built for service businesses in Oman &amp; GCC
          </motion.div>
          <motion.h1 variants={fadeUp} className="text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl md:text-6xl">
            Stop Losing Customers Because You Forgot to{' '}
            <span className="text-blue-600">Follow Up</span>
          </motion.h1>
          <motion.p variants={fadeUp} className="mt-6 text-lg text-gray-600 md:text-xl">
            Manage enquiries, track quotations, and turn more conversations into paying customers — all from one simple dashboard.
          </motion.p>
          <motion.div variants={fadeUp} className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
            <Link href="/register">
              <Button size="lg" className="text-base px-8">Start Free <ArrowRight className="h-5 w-5" /></Button>
            </Link>
            <a href="#how-it-works">
              <Button variant="outline" size="lg" className="text-base px-8">See How It Works</Button>
            </a>
          </motion.div>
          <motion.p variants={fadeUp} className="mt-4 text-sm text-gray-500 dark:text-gray-400">
            No credit card required · Free for up to 50 customers
          </motion.p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.4 }} className="mt-16 md:mt-20">
          <div className="mx-auto max-w-5xl rounded-2xl border border-gray-200 bg-white p-2 shadow-2xl shadow-gray-200/50">
            <div className="rounded-xl bg-gray-50 p-6">
              <div className="mb-4 flex items-center gap-3">
                <div className="flex gap-1.5">
                  <div className="h-3 w-3 rounded-full bg-red-400" />
                  <div className="h-3 w-3 rounded-full bg-amber-400" />
                  <div className="h-3 w-3 rounded-full bg-green-400" />
                </div>
                <div className="flex-1 rounded-lg bg-white px-4 py-1.5 text-center text-xs text-gray-400 dark:text-gray-500">
                  app.followup.om/dashboard
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                {[
                  { label: 'Total Customers', value: '247', icon: <Users className="h-4 w-4" />, color: 'text-blue-600 bg-blue-50' },
                  { label: 'Pending Quotes', value: '18', icon: <FileText className="h-4 w-4" />, color: 'text-amber-600 bg-amber-50' },
                  { label: 'Follow-ups Due', value: '12', icon: <Clock className="h-4 w-4" />, color: 'text-red-600 bg-red-50' },
                  { label: 'Revenue Won', value: '4,250 OMR', icon: <TrendingUp className="h-4 w-4" />, color: 'text-green-600 bg-green-50' },
                ].map((stat) => (
                  <div key={stat.label} className="rounded-lg bg-white p-4 shadow-sm">
                    <div className="flex items-center gap-2">
                      <div className={`rounded-md p-1.5 ${stat.color}`}>{stat.icon}</div>
                      <span className="text-xs text-gray-500 dark:text-gray-400">{stat.label}</span>
                    </div>
                    <p className="mt-2 text-xl font-bold text-gray-900 dark:text-gray-100">{stat.value}</p>
                  </div>
                ))}
              </div>
              <div className="mt-4 rounded-lg bg-white p-4 shadow-sm">
                <div className="mb-3 text-sm font-medium text-gray-700 dark:text-gray-300">Recent Follow-ups</div>
                {[
                  { name: 'Ahmed Al-Rashdi', service: 'AC Maintenance', status: 'Overdue', statusColor: 'text-red-600 bg-red-50', time: '2 days ago' },
                  { name: 'Mohammed Al-Balushi', service: 'Car Repair', status: 'Due Today', statusColor: 'text-amber-600 bg-amber-50', time: 'Today, 2:00 PM' },
                  { name: 'Sara Al-Lawati', service: 'Deep Cleaning', status: 'Upcoming', statusColor: 'text-blue-600 bg-blue-50', time: 'Tomorrow' },
                ].map((item) => (
                  <div key={item.name} className="flex items-center justify-between border-t border-gray-100 py-3 first:border-0 first:pt-0">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 text-xs font-medium text-gray-600 dark:text-gray-400">
                        {item.name.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{item.name}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">{item.service}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${item.statusColor}`}>{item.status}</span>
                      <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">{item.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

function ProblemSection() {
  return (
    <section className="bg-gray-900 py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-6">
        <motion.div className="mx-auto max-w-3xl text-center" initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-100px' }} variants={stagger}>
          <motion.h2 variants={fadeUp} className="text-3xl font-bold text-white sm:text-4xl">
            Every day, businesses lose customers they already had
          </motion.h2>
          <motion.p variants={fadeUp} className="mt-4 text-lg text-gray-400 dark:text-gray-500">
            A customer asks for a price. You send a quotation. They say &quot;I&apos;ll think about it.&quot; You get busy. They go somewhere else.
          </motion.p>
        </motion.div>
        <motion.div className="mt-16 grid gap-8 md:grid-cols-3" initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-100px' }} variants={stagger}>
          {[
            { icon: <MessageSquare className="h-6 w-6" />, stat: '60%', desc: 'of quotations never get a follow-up', detail: 'Business owners get busy and forget to check back with potential customers.' },
            { icon: <Clock className="h-6 w-6" />, stat: '48hrs', desc: 'is the window before customers move on', detail: 'After 48 hours without contact, the chance of conversion drops dramatically.' },
            { icon: <TrendingUp className="h-6 w-6" />, stat: '35%', desc: 'more revenue with consistent follow-ups', detail: 'Businesses that follow up consistently close significantly more deals.' },
          ].map((item) => (
            <motion.div key={item.stat} variants={fadeUp} className="rounded-xl border border-gray-800 bg-gray-800/50 p-6">
              <div className="mb-4 inline-flex rounded-lg bg-blue-600/10 p-2.5 text-blue-400">{item.icon}</div>
              <p className="text-3xl font-bold text-white">{item.stat}</p>
              <p className="mt-1 font-medium text-gray-300 dark:text-gray-600">{item.desc}</p>
              <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">{item.detail}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}

function FeaturesSection() {
  const features = [
    { icon: <Users className="h-6 w-6" />, title: 'Customer Management', desc: 'Track every customer, their enquiries, quotations, and history in one organized dashboard.' },
    { icon: <FileText className="h-6 w-6" />, title: 'Quotation Tracking', desc: 'Create, send, and monitor quotations. Never lose track of a pending deal again.' },
    { icon: <Bell className="h-6 w-6" />, title: 'Smart Follow-ups', desc: 'Automatic reminders at 24h, 48h, and 5 days. Customize the schedule for each customer.' },
    { icon: <Phone className="h-6 w-6" />, title: 'WhatsApp Integration', desc: 'One-click WhatsApp messaging with pre-filled templates. Reach customers where they already are.' },
    { icon: <Target className="h-6 w-6" />, title: 'Sales Pipeline', desc: 'Visual Kanban board to track deals from first contact to closed sale.' },
    { icon: <BarChart3 className="h-6 w-6" />, title: 'Analytics & Reports', desc: 'Track conversion rates, revenue, and team performance with real-time analytics.' },
  ]

  return (
    <section id="features" className="py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-6">
        <motion.div className="mx-auto max-w-2xl text-center" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
          <motion.h2 variants={fadeUp} className="text-3xl font-bold text-gray-900 sm:text-4xl">Everything you need to close more deals</motion.h2>
          <motion.p variants={fadeUp} className="mt-4 text-lg text-gray-600 dark:text-gray-400">Simple, powerful tools designed for service businesses that sell through WhatsApp and phone calls.</motion.p>
        </motion.div>
        <motion.div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
          {features.map((f) => (
            <motion.div key={f.title} variants={fadeUp} className="group rounded-xl border border-gray-200 bg-white p-6 transition-shadow hover:shadow-lg">
              <div className="mb-4 inline-flex rounded-lg bg-blue-50 dark:bg-blue-900/20 p-2.5 text-blue-600 transition-colors group-hover:bg-blue-600 group-hover:text-white">{f.icon}</div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{f.title}</h3>
              <p className="mt-2 text-sm text-gray-600 leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}

function HowItWorksSection() {
  const steps = [
    { step: '01', title: 'Add Your Customers', desc: 'Import or add customers as they enquire. Record their details, requested service, and quotation amount.', icon: <Users className="h-8 w-8" /> },
    { step: '02', title: 'Send Quotations', desc: 'Create professional quotations, track their status, and get notified when they are about to expire.', icon: <FileText className="h-8 w-8" /> },
    { step: '03', title: 'Get Reminded to Follow Up', desc: 'FollowUp automatically schedules reminders. Never forget to check back with a customer again.', icon: <Bell className="h-8 w-8" /> },
    { step: '04', title: 'Close More Sales', desc: 'Follow up via WhatsApp with one click. Track your pipeline and watch your revenue grow.', icon: <TrendingUp className="h-8 w-8" /> },
  ]

  return (
    <section id="how-it-works" className="bg-gray-50 py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-6">
        <motion.div className="mx-auto max-w-2xl text-center" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
          <motion.h2 variants={fadeUp} className="text-3xl font-bold text-gray-900 sm:text-4xl">Start recovering lost sales in minutes</motion.h2>
          <motion.p variants={fadeUp} className="mt-4 text-lg text-gray-600 dark:text-gray-400">No complex setup. No training needed. Just add customers and let FollowUp do the rest.</motion.p>
        </motion.div>
        <motion.div className="mt-16 grid gap-8 md:grid-cols-2 lg:grid-cols-4" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
          {steps.map((s) => (
            <motion.div key={s.step} variants={fadeUp} className="relative text-center">
              <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-lg shadow-blue-600/25">{s.icon}</div>
              <div className="mb-2 text-sm font-bold text-blue-600">STEP {s.step}</div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{s.title}</h3>
              <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">{s.desc}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}

function PricingSection() {
  return (
    <section id="pricing" className="py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-6">
        <motion.div className="mx-auto max-w-2xl text-center" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
          <motion.h2 variants={fadeUp} className="text-3xl font-bold text-gray-900 sm:text-4xl">Simple, transparent pricing</motion.h2>
          <motion.p variants={fadeUp} className="mt-4 text-lg text-gray-600 dark:text-gray-400">Start free. Upgrade when you need more. Cancel anytime.</motion.p>
        </motion.div>
        <motion.div className="mt-16 grid gap-8 md:grid-cols-3" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
          {(Object.entries(SUBSCRIPTION_PLANS) as [string, typeof SUBSCRIPTION_PLANS[keyof typeof SUBSCRIPTION_PLANS]][]).map(([key, plan]) => (
            <motion.div key={key} variants={fadeUp} className={`relative rounded-2xl border p-8 ${key === 'business' ? 'border-blue-600 bg-white shadow-xl shadow-blue-600/10' : 'border-gray-200 bg-white dark:bg-gray-800'}`}>
              {key === 'business' && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 rounded-full bg-blue-600 px-4 py-1 text-sm font-medium text-white">Most Popular</div>
              )}
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{plan.name}</h3>
              <div className="mt-4 flex items-baseline gap-1">
                <span className="text-4xl font-bold text-gray-900 dark:text-gray-100">{plan.price}</span>
                <span className="text-gray-500 dark:text-gray-400">OMR/month</span>
              </div>
              <ul className="mt-8 space-y-3">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-3 text-sm text-gray-600 dark:text-gray-400">
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-green-500" />
                    {f}
                  </li>
                ))}
              </ul>
              <Link href="/register" className="mt-8 block">
                <Button variant={key === 'business' ? 'primary' : 'outline'} className="w-full" size="lg">Get Started</Button>
              </Link>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}

function FAQSection() {
  const [openIdx, setOpenIdx] = useState<number | null>(null)
  const faqs = [
    { q: 'Is FollowUp suitable for my type of business?', a: 'FollowUp is designed for any service business that sends quotations and needs to follow up with customers — car repair shops, AC maintenance companies, cleaning services, contractors, and more.' },
    { q: 'Do I need a WhatsApp Business account?', a: 'No. FollowUp uses standard WhatsApp click-to-chat links that work with any WhatsApp account. For advanced automation, we plan to support the official WhatsApp Business API in the future.' },
    { q: 'Can I try FollowUp for free?', a: 'Yes! The Starter plan lets you manage up to 50 customers completely free during the trial period. No credit card required to get started.' },
    { q: 'How does the follow-up reminder system work?', a: 'When you create a customer or quotation, FollowUp automatically suggests follow-up reminders at 24 hours, 48 hours, and 5 days. You can customize these schedules and get notified when it is time to follow up.' },
    { q: 'Is my data secure?', a: 'Absolutely. We use Supabase with PostgreSQL and Row Level Security to ensure your business data is completely isolated. Only your team can access your customers and quotations.' },
    { q: 'Can my team use FollowUp together?', a: 'Yes! The Pro plan includes team management. You can invite employees, assign customers and follow-ups, and track everyone\'s performance.' },
  ]

  return (
    <section id="faq" className="bg-gray-50 py-20 md:py-28">
      <div className="mx-auto max-w-3xl px-6">
        <motion.div className="text-center" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
          <motion.h2 variants={fadeUp} className="text-3xl font-bold text-gray-900 sm:text-4xl">Frequently asked questions</motion.h2>
        </motion.div>
        <motion.div className="mt-12 space-y-3" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
          {faqs.map((faq, i) => (
            <motion.div key={i} variants={fadeUp} className="rounded-xl border border-gray-200 bg-white dark:bg-gray-800">
              <button className="flex w-full items-center justify-between px-6 py-4 text-left" onClick={() => setOpenIdx(openIdx === i ? null : i)}>
                <span className="font-medium text-gray-900 dark:text-gray-100">{faq.q}</span>
                <ChevronDown className={`h-5 w-5 shrink-0 text-gray-400 transition-transform ${openIdx === i ? 'rotate-180' : ''}`} />
              </button>
              {openIdx === i && <div className="px-6 pb-4 text-sm text-gray-600 leading-relaxed">{faq.a}</div>}
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}

function CTASection() {
  return (
    <section className="py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-6">
        <div className="rounded-2xl bg-gray-900 px-8 py-16 text-center md:px-16">
          <h2 className="text-3xl font-bold text-white sm:text-4xl">Start recovering lost customers today</h2>
          <p className="mt-4 text-lg text-gray-400 dark:text-gray-500">Join businesses across Oman and the GCC that use FollowUp to close more deals.</p>
          <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
            <Link href="/register">
              <Button size="lg" className="bg-white text-gray-900 hover:bg-gray-100 dark:hover:bg-gray-700 px-8 text-base">Start Free <ArrowRight className="h-5 w-5" /></Button>
            </Link>
          </div>
          <p className="mt-4 text-sm text-gray-500 dark:text-gray-400">Free plan available · No credit card required</p>
        </div>
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer className="border-t border-gray-200 bg-white py-12">
      <div className="mx-auto max-w-7xl px-6">
        <div className="flex flex-col items-center justify-between gap-6 md:flex-row">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600">
              <Bell className="h-4 w-4 text-white" />
            </div>
            <span className="text-xl font-bold text-gray-900 dark:text-gray-100">FollowUp</span>
          </div>
          <div className="flex gap-8 text-sm text-gray-500 dark:text-gray-400">
            <a href="#features" className="hover:text-gray-900 dark:text-gray-100">Features</a>
            <a href="#pricing" className="hover:text-gray-900 dark:text-gray-100">Pricing</a>
            <a href="#faq" className="hover:text-gray-900 dark:text-gray-100">FAQ</a>
          </div>
          <p className="text-sm text-gray-400 dark:text-gray-500">&copy; 2026 FollowUp. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}

export default function LandingPage() {
  return (
    <>
      <Navbar />
      <HeroSection />
      <ProblemSection />
      <FeaturesSection />
      <HowItWorksSection />
      <PricingSection />
      <FAQSection />
      <CTASection />
      <Footer />
    </>
  )
}
