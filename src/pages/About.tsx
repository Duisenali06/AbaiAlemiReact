import { BookOpen, ListPlus, PenLine, Trophy } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Kicker, PageHeader, Reveal } from '../components/ui'
import { useLang } from '../i18n/LangContext'

const stack = ['React 19 + TypeScript', 'React Router 7', 'Vite', 'Tailwind CSS 4', 'Firebase Auth + Firestore', 'Vercel Functions (API)', 'PWA · Workbox']

export default function About() {
  const { t } = useLang()
  const steps = [
    { icon: BookOpen, text: t('about.step1') },
    { icon: ListPlus, text: t('about.step2') },
    { icon: PenLine, text: t('about.step3') },
    { icon: Trophy, text: t('about.step4') },
  ]
  return (
    <>
      <PageHeader kicker={t('about.kicker')} title={t('about.title')} lead={t('about.lead')} />
      <section className="mx-auto max-w-6xl space-y-14 px-4 py-14 sm:px-6">
        <Reveal className="max-w-3xl">
          <Kicker>{t('about.missionTitle')}</Kicker>
          <p className="mt-3 font-serif text-3xl leading-snug">{t('about.mission')}</p>
        </Reveal>

        <div>
          <Kicker>{t('about.howTitle')}</Kicker>
          <ol className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((s, i) => (
              <Reveal key={i} delay={i * 0.06}>
                <li className="h-full rounded-2xl border border-sand bg-paper p-6">
                  <span className="font-serif text-4xl text-gold">{i + 1}</span>
                  <s.icon className="mt-3 text-forest" size={24} strokeWidth={1.5} />
                  <p className="mt-3 text-ink-soft">{s.text}</p>
                </li>
              </Reveal>
            ))}
          </ol>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/works" className="rounded-full bg-forest px-6 py-3 font-medium text-paper hover:bg-forest-dark">
              {t('nav.works')}
            </Link>
            <Link to="/signup" className="rounded-full border border-ink/20 px-6 py-3 font-medium hover:border-forest hover:text-forest">
              {t('home.startMarathon')}
            </Link>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <section className="rounded-3xl bg-forest p-8 text-paper">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-light">{t('about.techTitle')}</p>
            <ul className="mt-4 flex flex-wrap gap-2">
              {stack.map((s) => (
                <li key={s} className="rounded-full bg-white/10 px-3 py-1.5 text-sm">
                  {s}
                </li>
              ))}
            </ul>
          </section>
          <section className="rounded-3xl border border-sand bg-paper p-8">
            <Kicker>{t('about.sourcesTitle')}</Kicker>
            <p className="mt-3 text-ink-soft">{t('about.sources')}</p>
          </section>
        </div>
      </section>
    </>
  )
}
