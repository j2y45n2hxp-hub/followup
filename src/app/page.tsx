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
import { useLocale } from '@/components/locale-provider'

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
}

const stagger = {
  visible: { transition: { staggerChildren: 0.1 } },
}

function Navbar() {
  const [open, setOpen] = useState(false)
  const { t, locale } = useLocale()
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-gray-200/60 bg-white/80 backdrop-blur-xl dark:border-gray-700/60 dark:bg-gray-900/80">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600">
            <Bell className="h-4 w-4 text-white" />
          </div>
          <span className="text-xl font-bold text-gray-900 dark:text-gray-100">FollowUp</span>
        </Link>
        <div className="hidden items-center gap-8 md:flex">
          <a href="#features" className="text-sm font-medium text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100">{t('landing.features')}</a>
          <a href="#how-it-works" className="text-sm font-medium text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100">{t('landing.how_it_works')}</a>
          <a href="#pricing" className="text-sm font-medium text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100">{t('landing.pricing')}</a>
          <a href="#faq" className="text-sm font-medium text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100">{t('landing.faq')}</a>
        </div>
        <div className="hidden items-center gap-3 md:flex">
          <Link href="/login">
            <Button variant="ghost">{t('landing.log_in')}</Button>
          </Link>
          <Link href="/register">
            <Button>{t('landing.start_free')} <ArrowRight className={`h-4 w-4 ${locale === 'ar' ? 'rotate-180' : ''}`} /></Button>
          </Link>
        </div>
        <button className="md:hidden" onClick={() => setOpen(!open)}>
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>
      {open && (
        <div className="border-t border-gray-100 bg-white px-6 py-4 md:hidden dark:border-gray-700 dark:bg-gray-900">
          <div className="flex flex-col gap-4">
            <a href="#features" className="text-sm font-medium text-gray-600 dark:text-gray-400" onClick={() => setOpen(false)}>{t('landing.features')}</a>
            <a href="#how-it-works" className="text-sm font-medium text-gray-600 dark:text-gray-400" onClick={() => setOpen(false)}>{t('landing.how_it_works')}</a>
            <a href="#pricing" className="text-sm font-medium text-gray-600 dark:text-gray-400" onClick={() => setOpen(false)}>{t('landing.pricing')}</a>
            <a href="#faq" className="text-sm font-medium text-gray-600 dark:text-gray-400" onClick={() => setOpen(false)}>{t('landing.faq')}</a>
            <div className="flex gap-3 pt-2">
              <Link href="/login" className="flex-1"><Button variant="outline" className="w-full">{t('landing.log_in')}</Button></Link>
              <Link href="/register" className="flex-1"><Button className="w-full">{t('landing.start_free')}</Button></Link>
            </div>
          </div>
        </div>
      )}
    </nav>
  )
}

function HeroSection() {
  const { t, locale } = useLocale()
  return (
    <section className="relative overflow-hidden pt-32 pb-20 md:pt-40 md:pb-32">
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 h-[600px] w-[600px] rounded-full bg-blue-100/50 blur-3xl dark:bg-blue-900/20" />
      </div>
      <div className="mx-auto max-w-7xl px-6">
        <motion.div className="mx-auto max-w-3xl text-center" initial="hidden" animate="visible" variants={stagger}>
          <motion.div variants={fadeUp} className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 dark:bg-blue-900/20 px-4 py-1.5 text-sm font-medium text-blue-700 dark:text-blue-400">
            <Zap className="h-4 w-4" /> {t('landing.badge')}
          </motion.div>
          <motion.h1 variants={fadeUp} className="text-4xl font-bold tracking-tight text-gray-900 dark:text-gray-100 sm:text-5xl md:text-6xl">
            {t('landing.hero_title_main')}{' '}
            <span className="text-blue-600">{t('landing.hero_title_highlight')}</span>
          </motion.h1>
          <motion.p variants={fadeUp} className="mt-6 text-lg text-gray-600 dark:text-gray-400 md:text-xl">
            {t('landing.hero_desc')}
          </motion.p>
          <motion.div variants={fadeUp} className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
            <Link href="/register">
              <Button size="lg" className="text-base px-8">{t('landing.start_free')} <ArrowRight className={`h-5 w-5 ${locale === 'ar' ? 'rotate-180' : ''}`} /></Button>
            </Link>
            <a href="#how-it-works">
              <Button variant="outline" size="lg" className="text-base px-8">{t('landing.see_how')}</Button>
            </a>
          </motion.div>
          <motion.p variants={fadeUp} className="mt-4 text-sm text-gray-500 dark:text-gray-400">
            {t('landing.no_credit_card')}
          </motion.p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.4 }} className="mt-16 md:mt-20">
          <div className="mx-auto max-w-5xl rounded-2xl border border-gray-200 bg-white p-2 shadow-2xl shadow-gray-200/50 dark:border-gray-700 dark:bg-gray-800 dark:shadow-gray-900/50">
            <div className="rounded-xl bg-gray-50 p-6 dark:bg-gray-900">
              <div className="mb-4 flex items-center gap-3">
                <div className="flex gap-1.5">
                  <div className="h-3 w-3 rounded-full bg-red-400" />
                  <div className="h-3 w-3 rounded-full bg-amber-400" />
                  <div className="h-3 w-3 rounded-full bg-green-400" />
                </div>
                <div className="flex-1 rounded-lg bg-white dark:bg-gray-800 px-4 py-1.5 text-center text-xs text-gray-400 dark:text-gray-500">
                  {t('landing.dashboard_preview')}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                {[
                  { label: t('landing.total_customers'), value: '247', icon: <Users className="h-4 w-4" />, color: 'text-blue-600 bg-blue-50 dark:bg-blue-900/20' },
                  { label: t('landing.pending_quotes'), value: '18', icon: <FileText className="h-4 w-4" />, color: 'text-amber-600 bg-amber-50 dark:bg-amber-900/20' },
                  { label: t('landing.followups_due'), value: '12', icon: <Clock className="h-4 w-4" />, color: 'text-red-600 bg-red-50 dark:bg-red-900/20' },
                  { label: t('landing.revenue_won'), value: '4,250 OMR', icon: <TrendingUp className="h-4 w-4" />, color: 'text-green-600 bg-green-50 dark:bg-green-900/20' },
                ].map((stat) => (
                  <div key={stat.label} className="rounded-lg bg-white dark:bg-gray-800 p-4 shadow-sm">
                    <div className="flex items-center gap-2">
                      <div className={`rounded-md p-1.5 ${stat.color}`}>{stat.icon}</div>
                      <span className="text-xs text-gray-500 dark:text-gray-400">{stat.label}</span>
                    </div>
                    <p className="mt-2 text-xl font-bold text-gray-900 dark:text-gray-100">{stat.value}</p>
                  </div>
                ))}
              </div>
              <div className="mt-4 rounded-lg bg-white dark:bg-gray-800 p-4 shadow-sm">
                <div className="mb-3 text-sm font-medium text-gray-700 dark:text-gray-300">{t('landing.recent_followups')}</div>
                {[
                  { name: 'Ahmed Al-Rashdi', service: 'AC Maintenance', status: 'Overdue', statusColor: 'text-red-600 bg-red-50 dark:bg-red-900/20', time: '2 days ago' },
                  { name: 'Mohammed Al-Balushi', service: 'Car Repair', status: 'Due Today', statusColor: 'text-amber-600 bg-amber-50 dark:bg-amber-900/20', time: 'Today, 2:00 PM' },
                  { name: 'Sara Al-Lawati', service: 'Deep Cleaning', status: 'Upcoming', statusColor: 'text-blue-600 bg-blue-50 dark:bg-blue-900/20', time: 'Tomorrow' },
                ].map((item) => (
                  <div key={item.name} className="flex items-center justify-between border-t border-gray-100 dark:border-gray-700 py-3 first:border-0 first:pt-0">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-700 text-xs font-medium text-gray-600 dark:text-gray-400">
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
  const { t } = useLocale()
  return (
    <section className="bg-gray-900 py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-6">
        <motion.div className="mx-auto max-w-3xl text-center" initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-100px' }} variants={stagger}>
          <motion.h2 variants={fadeUp} className="text-3xl font-bold text-white sm:text-4xl">
            {t('landing.problem_title')}
          </motion.h2>
          <motion.p variants={fadeUp} className="mt-4 text-lg text-gray-400">
            {t('landing.problem_desc')}
          </motion.p>
        </motion.div>
        <motion.div className="mt-16 grid gap-8 md:grid-cols-3" initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-100px' }} variants={stagger}>
          {[
            { icon: <MessageSquare className="h-6 w-6" />, stat: t('landing.stat1'), desc: t('landing.stat1_desc'), detail: t('landing.stat1_detail') },
            { icon: <Clock className="h-6 w-6" />, stat: t('landing.stat2'), desc: t('landing.stat2_desc'), detail: t('landing.stat2_detail') },
            { icon: <TrendingUp className="h-6 w-6" />, stat: t('landing.stat3'), desc: t('landing.stat3_desc'), detail: t('landing.stat3_detail') },
          ].map((item) => (
            <motion.div key={item.stat} variants={fadeUp} className="rounded-xl border border-gray-800 bg-gray-800/50 p-6">
              <div className="mb-4 inline-flex rounded-lg bg-blue-600/10 p-2.5 text-blue-400">{item.icon}</div>
              <p className="text-3xl font-bold text-white">{item.stat}</p>
              <p className="mt-1 font-medium text-gray-300">{item.desc}</p>
              <p className="mt-3 text-sm text-gray-500">{item.detail}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}

function FeaturesSection() {
  const { t } = useLocale()
  const features = [
    { icon: <Users className="h-6 w-6" />, title: t('landing.feat_customers'), desc: t('landing.feat_customers_desc') },
    { icon: <FileText className="h-6 w-6" />, title: t('landing.feat_quotations'), desc: t('landing.feat_quotations_desc') },
    { icon: <Bell className="h-6 w-6" />, title: t('landing.feat_followups'), desc: t('landing.feat_followups_desc') },
    { icon: <Phone className="h-6 w-6" />, title: t('landing.feat_whatsapp'), desc: t('landing.feat_whatsapp_desc') },
    { icon: <Target className="h-6 w-6" />, title: t('landing.feat_pipeline'), desc: t('landing.feat_pipeline_desc') },
    { icon: <BarChart3 className="h-6 w-6" />, title: t('landing.feat_analytics'), desc: t('landing.feat_analytics_desc') },
  ]

  return (
    <section id="features" className="py-20 md:py-28 dark:bg-gray-950">
      <div className="mx-auto max-w-7xl px-6">
        <motion.div className="mx-auto max-w-2xl text-center" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
          <motion.h2 variants={fadeUp} className="text-3xl font-bold text-gray-900 dark:text-gray-100 sm:text-4xl">{t('landing.features_title')}</motion.h2>
          <motion.p variants={fadeUp} className="mt-4 text-lg text-gray-600 dark:text-gray-400">{t('landing.features_desc')}</motion.p>
        </motion.div>
        <motion.div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
          {features.map((f) => (
            <motion.div key={f.title} variants={fadeUp} className="group rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6 transition-shadow hover:shadow-lg">
              <div className="mb-4 inline-flex rounded-lg bg-blue-50 dark:bg-blue-900/20 p-2.5 text-blue-600 transition-colors group-hover:bg-blue-600 group-hover:text-white">{f.icon}</div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{f.title}</h3>
              <p className="mt-2 text-sm text-gray-600 dark:text-gray-400 leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}

function HowItWorksSection() {
  const { t } = useLocale()
  const steps = [
    { step: '01', title: t('landing.step1_title'), desc: t('landing.step1_desc'), icon: <Users className="h-8 w-8" /> },
    { step: '02', title: t('landing.step2_title'), desc: t('landing.step2_desc'), icon: <FileText className="h-8 w-8" /> },
    { step: '03', title: t('landing.step3_title'), desc: t('landing.step3_desc'), icon: <Bell className="h-8 w-8" /> },
    { step: '04', title: t('landing.step4_title'), desc: t('landing.step4_desc'), icon: <TrendingUp className="h-8 w-8" /> },
  ]

  return (
    <section id="how-it-works" className="bg-gray-50 dark:bg-gray-900 py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-6">
        <motion.div className="mx-auto max-w-2xl text-center" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
          <motion.h2 variants={fadeUp} className="text-3xl font-bold text-gray-900 dark:text-gray-100 sm:text-4xl">{t('landing.how_title')}</motion.h2>
          <motion.p variants={fadeUp} className="mt-4 text-lg text-gray-600 dark:text-gray-400">{t('landing.how_desc')}</motion.p>
        </motion.div>
        <motion.div className="mt-16 grid gap-8 md:grid-cols-2 lg:grid-cols-4" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
          {steps.map((s) => (
            <motion.div key={s.step} variants={fadeUp} className="relative text-center">
              <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-lg shadow-blue-600/25">{s.icon}</div>
              <div className="mb-2 text-sm font-bold text-blue-600">{t('landing.step_label')} {s.step}</div>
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
  const { t } = useLocale()
  return (
    <section id="pricing" className="py-20 md:py-28 dark:bg-gray-950">
      <div className="mx-auto max-w-7xl px-6">
        <motion.div className="mx-auto max-w-2xl text-center" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
          <motion.h2 variants={fadeUp} className="text-3xl font-bold text-gray-900 dark:text-gray-100 sm:text-4xl">{t('landing.pricing_title')}</motion.h2>
          <motion.p variants={fadeUp} className="mt-4 text-lg text-gray-600 dark:text-gray-400">{t('landing.pricing_desc')}</motion.p>
        </motion.div>
        <motion.div className="mt-16 grid gap-8 md:grid-cols-3" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
          {(Object.entries(SUBSCRIPTION_PLANS) as [string, typeof SUBSCRIPTION_PLANS[keyof typeof SUBSCRIPTION_PLANS]][]).map(([key, plan]) => (
            <motion.div key={key} variants={fadeUp} className={`relative rounded-2xl border p-8 ${key === 'business' ? 'border-blue-600 bg-white dark:bg-gray-800 shadow-xl shadow-blue-600/10' : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800'}`}>
              {key === 'business' && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 rounded-full bg-blue-600 px-4 py-1 text-sm font-medium text-white">{t('landing.most_popular')}</div>
              )}
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{plan.name}</h3>
              <div className="mt-4 flex items-baseline gap-1">
                <span className="text-4xl font-bold text-gray-900 dark:text-gray-100">{plan.price}</span>
                <span className="text-gray-500 dark:text-gray-400">{t('landing.per_month')}</span>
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
                <Button variant={key === 'business' ? 'primary' : 'outline'} className="w-full" size="lg">{t('landing.get_started')}</Button>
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
  const { t } = useLocale()
  const faqs = [
    { q: t('landing.faq1_q'), a: t('landing.faq1_a') },
    { q: t('landing.faq2_q'), a: t('landing.faq2_a') },
    { q: t('landing.faq3_q'), a: t('landing.faq3_a') },
    { q: t('landing.faq4_q'), a: t('landing.faq4_a') },
    { q: t('landing.faq5_q'), a: t('landing.faq5_a') },
    { q: t('landing.faq6_q'), a: t('landing.faq6_a') },
  ]

  return (
    <section id="faq" className="bg-gray-50 dark:bg-gray-900 py-20 md:py-28">
      <div className="mx-auto max-w-3xl px-6">
        <motion.div className="text-center" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
          <motion.h2 variants={fadeUp} className="text-3xl font-bold text-gray-900 dark:text-gray-100 sm:text-4xl">{t('landing.faq_title')}</motion.h2>
        </motion.div>
        <motion.div className="mt-12 space-y-3" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
          {faqs.map((faq, i) => (
            <motion.div key={i} variants={fadeUp} className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
              <button className="flex w-full items-center justify-between px-6 py-4 text-left" onClick={() => setOpenIdx(openIdx === i ? null : i)}>
                <span className="font-medium text-gray-900 dark:text-gray-100">{faq.q}</span>
                <ChevronDown className={`h-5 w-5 shrink-0 text-gray-400 transition-transform ${openIdx === i ? 'rotate-180' : ''}`} />
              </button>
              {openIdx === i && <div className="px-6 pb-4 text-sm text-gray-600 dark:text-gray-400 leading-relaxed">{faq.a}</div>}
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}

function CTASection() {
  const { t, locale } = useLocale()
  return (
    <section className="py-20 md:py-28 dark:bg-gray-950">
      <div className="mx-auto max-w-7xl px-6">
        <div className="rounded-2xl bg-gray-900 px-8 py-16 text-center md:px-16">
          <h2 className="text-3xl font-bold text-white sm:text-4xl">{t('landing.cta_title')}</h2>
          <p className="mt-4 text-lg text-gray-400">{t('landing.cta_desc')}</p>
          <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
            <Link href="/register">
              <Button size="lg" className="bg-white text-gray-900 hover:bg-gray-100 dark:hover:bg-gray-200 px-8 text-base">{t('landing.start_free')} <ArrowRight className={`h-5 w-5 ${locale === 'ar' ? 'rotate-180' : ''}`} /></Button>
            </Link>
          </div>
          <p className="mt-4 text-sm text-gray-500">{t('landing.free_plan')}</p>
        </div>
      </div>
    </section>
  )
}

function Footer() {
  const { t } = useLocale()
  return (
    <footer className="border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 py-12">
      <div className="mx-auto max-w-7xl px-6">
        <div className="flex flex-col items-center justify-between gap-6 md:flex-row">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600">
              <Bell className="h-4 w-4 text-white" />
            </div>
            <span className="text-xl font-bold text-gray-900 dark:text-gray-100">FollowUp</span>
          </div>
          <div className="flex gap-8 text-sm text-gray-500 dark:text-gray-400">
            <a href="#features" className="hover:text-gray-900 dark:hover:text-gray-100">{t('landing.features')}</a>
            <a href="#pricing" className="hover:text-gray-900 dark:hover:text-gray-100">{t('landing.pricing')}</a>
            <a href="#faq" className="hover:text-gray-900 dark:hover:text-gray-100">{t('landing.faq')}</a>
          </div>
          <p className="text-sm text-gray-400 dark:text-gray-500">{t('landing.copyright')}</p>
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
