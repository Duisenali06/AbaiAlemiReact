import { AlertTriangle } from 'lucide-react'
import type { ReactNode } from 'react'
import { useAuth } from '../../context/AuthContext'
import { useLang } from '../../i18n/LangContext'
import { Kicker, Ornament } from '../ui'

/** Общая обёртка страниц Login / Signup */
export function AuthLayout({ title, lead, children }: { title: string; lead: string; children: ReactNode }) {
  const { configured } = useAuth()
  const { t } = useLang()
  return (
    <section className="ornament-bg">
      <div className="mx-auto grid max-w-5xl items-center gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1fr_1.1fr] md:py-20">
        <div>
          <Kicker>{t('brand.name')}</Kicker>
          <h1 className="mt-3 font-serif text-5xl font-semibold leading-tight">{title}</h1>
          <p className="mt-4 text-lg text-ink-soft">{lead}</p>
          <Ornament className="mt-6 text-gold" />
          <p className="mt-6 font-serif text-2xl italic text-ink-soft">«{t('home.motto')}»</p>
        </div>
        <div className="rounded-3xl border border-sand bg-paper p-6 shadow-xl shadow-forest/5 sm:p-8">
          {!configured && (
            <p className="mb-5 flex items-start gap-2 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900" role="alert">
              <AlertTriangle size={16} className="mt-0.5 shrink-0" /> {t('err.notConfigured')}
            </p>
          )}
          {children}
        </div>
      </div>
    </section>
  )
}
