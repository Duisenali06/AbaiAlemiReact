import { motion } from 'framer-motion'
import { ArrowRight, BookOpen, Feather, Library, Lightbulb, ScrollText, Trophy } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Kicker, Ornament, Reveal } from '../components/ui'
import { abaiNumbers } from '../data/bio'
import { thoughtOfTheDay } from '../data/extra'
import { useLang } from '../i18n/LangContext'
import type { UiKey } from '../i18n/ui'

/**
 * Портрет Абая. Сначала берётся локальный файл public/abai.jpg (если вы его положите),
 * иначе — фотография из Wikimedia Commons (общественное достояние).
 * Источник: https://commons.wikimedia.org/wiki/File:Abai_Kunanbaev.jpg
 */
const PORTRAIT_SOURCES = [
  '/abai.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/thumb/2/23/Abai_Kunanbaev.jpg/960px-Abai_Kunanbaev.jpg',
]

function Portrait() {
  const { t } = useLang()
  const [srcIndex, setSrcIndex] = useState(0)
  const src = PORTRAIT_SOURCES[srcIndex]
  return (
    <div className="relative mx-auto aspect-[4/5] w-full max-w-sm">
      <div className="absolute -inset-3 rounded-[2rem] border border-gold/50" />
      <div className="relative h-full overflow-hidden rounded-[1.75rem] bg-forest shadow-2xl shadow-forest/20">
        {src ? (
          <>
            <img
              src={src}
              alt="Абай Құнанбайұлы"
              className="h-full w-full origin-[50%_25%] scale-[1.3] object-cover object-[50%_20%] grayscale-[15%] sepia-[25%]"
              onError={() => setSrcIndex((i) => i + 1)}
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-forest-dark/50 via-transparent to-transparent" />
          </>
        ) : (
          <div className="ornament-bg flex h-full flex-col items-center justify-center gap-4 p-8 text-center">
            <span className="font-serif text-[9rem] leading-none text-gold-light">А</span>
            <Ornament className="text-gold" />
            <span className="font-serif text-2xl text-paper">Абай Құнанбайұлы</span>
            <span className="text-xs text-milk/60">{t('home.portraitHint')}</span>
          </div>
        )}
      </div>
      <div className="absolute -bottom-5 left-1/2 -translate-x-1/2 rounded-full bg-paper px-5 py-2 font-serif text-lg text-ink shadow-md">
        1845 — 1904
      </div>
    </div>
  )
}

const sections: { to: string; title: UiKey; sub: { kz: string; ru: string }; icon: typeof BookOpen }[] = [
  { to: '/biography', title: 'nav.bio', sub: { kz: 'Абайдың өмір жолы', ru: 'Жизненный путь Абая' }, icon: ScrollText },
  { to: '/works?type=poem', title: 'nav.poems', sub: { kz: 'Поэзия әлемі', ru: 'Мир поэзии' }, icon: Feather },
  { to: '/works?type=word', title: 'nav.words', sub: { kz: 'Философиялық мұра', ru: 'Философское наследие' }, icon: BookOpen },
  { to: '/today', title: 'nav.today', sub: { kz: 'Қазіргі заман және Абай', ru: 'Современность и Абай' }, icon: Lightbulb },
]

export default function Home() {
  const { t, l } = useLang()
  const thought = thoughtOfTheDay()

  return (
    <>
      {/* Обложка */}
      <section className="ornament-bg overflow-hidden">
        <div className="mx-auto grid max-w-6xl items-center gap-14 px-4 py-16 sm:px-6 md:grid-cols-[1.2fr_1fr] md:py-24">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
            <Kicker>{t('home.kicker')}</Kicker>
            <h1 className="mt-5 whitespace-pre-line font-serif text-5xl font-semibold leading-[0.95] text-ink sm:text-6xl xl:text-8xl">
              {t('home.title')}
            </h1>
            <p className="mt-6 max-w-lg text-lg leading-relaxed text-ink-soft">{t('home.lead')}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/biography"
                className="inline-flex items-center gap-2 rounded-full bg-forest px-6 py-3 font-medium text-paper transition hover:bg-forest-dark"
              >
                {t('home.cta')} <ArrowRight size={18} />
              </Link>
              <Link
                to="/works?type=word"
                className="inline-flex items-center gap-2 rounded-full border border-ink/20 px-6 py-3 font-medium text-ink transition hover:border-forest hover:text-forest"
              >
                {t('home.cta2')}
              </Link>
            </div>
          </motion.div>
          <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.9, delay: 0.15 }}>
            <Portrait />
          </motion.div>
        </div>
      </section>

      {/* Зачем читать Абая */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <Reveal className="max-w-3xl">
          <Kicker>{t('home.whyKicker')}</Kicker>
          <h2 className="mt-3 font-serif text-4xl font-semibold leading-tight sm:text-5xl">{t('home.whyTitle')}</h2>
          <p className="mt-4 text-lg text-ink-soft">{t('home.whyText')}</p>
        </Reveal>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {sections.map((s, i) => (
            <Reveal key={s.to} delay={i * 0.08}>
              <Link
                to={s.to}
                className="group flex h-full flex-col justify-between rounded-2xl border border-sand bg-paper p-6 shadow-sm transition hover:-translate-y-1 hover:border-gold/60 hover:shadow-lg"
              >
                <s.icon className="text-forest" size={28} strokeWidth={1.5} />
                <div className="mt-10">
                  <p className="font-serif text-2xl font-semibold text-ink">{t(s.title)}</p>
                  <p className="mt-1 text-sm text-ink-soft">{l(s.sub)}</p>
                </div>
                <ArrowRight className="mt-4 text-gold transition group-hover:translate-x-1" size={18} />
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Каталог и марафон чтения */}
      <section className="mx-auto grid max-w-6xl gap-5 px-4 pb-20 sm:px-6 md:grid-cols-2">
        <Reveal>
          <Link to="/works" className="group flex h-full flex-col rounded-3xl border border-sand bg-paper p-8 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
            <Library className="text-forest" size={30} strokeWidth={1.5} />
            <h2 className="mt-6 font-serif text-3xl font-semibold">{t('home.catalogTitle')}</h2>
            <p className="mt-3 text-ink-soft">{t('home.catalogText')}</p>
            <span className="mt-auto inline-flex items-center gap-2 pt-6 font-medium text-forest">
              {t('nav.works')} <ArrowRight size={16} className="transition group-hover:translate-x-1" />
            </span>
          </Link>
        </Reveal>
        <Reveal delay={0.08}>
          <Link to="/plans" className="group flex h-full flex-col rounded-3xl bg-forest p-8 text-paper shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
            <Trophy className="text-gold-light" size={30} strokeWidth={1.5} />
            <h2 className="mt-6 font-serif text-3xl font-semibold">{t('home.marathonTitle')}</h2>
            <p className="mt-3 text-milk/80">{t('home.marathonText')}</p>
            <span className="mt-auto inline-flex items-center gap-2 pt-6 font-medium text-gold-light">
              {t('home.startMarathon')} <ArrowRight size={16} className="transition group-hover:translate-x-1" />
            </span>
          </Link>
        </Reveal>
      </section>

      {/* Мысль дня */}
      <section className="bg-forest text-paper">
        <div className="ornament-bg">
          <div className="mx-auto max-w-4xl px-4 py-20 text-center sm:px-6">
            <Reveal>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-light">{t('home.thoughtKicker')}</p>
              <blockquote className="mt-6 font-serif text-4xl italic leading-tight sm:text-6xl">«{thought.quote}»</blockquote>
              <p className="mt-4 text-sm text-milk/70">— {l(thought.source)}</p>
              <Ornament className="mx-auto mt-8 text-gold-light" />
              <p className="mx-auto mt-8 max-w-2xl text-lg text-milk/90">{l(thought.meaning)}</p>
              <p className="mx-auto mt-6 max-w-2xl rounded-2xl bg-white/5 px-6 py-4 text-milk">
                <span className="font-semibold text-gold-light">{t('home.thoughtQuestion')}</span> {l(thought.question)}
              </p>
              <Link to={thought.link} className="mt-8 inline-flex items-center gap-2 text-gold-light hover:underline">
                {t('common.readMore')} <ArrowRight size={16} />
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Абай в цифрах */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <Reveal>
          <Kicker>{t('home.numbersKicker')}</Kicker>
        </Reveal>
        <div className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-sand bg-sand md:grid-cols-4">
          {abaiNumbers.map((n, i) => (
            <Reveal key={n.value} delay={i * 0.08} className="bg-paper p-6 sm:p-8">
              <p className="font-serif text-4xl font-semibold text-forest sm:text-5xl">{n.value}</p>
              <p className="mt-2 text-sm text-ink-soft">{l(n.label)}</p>
            </Reveal>
          ))}
        </div>
        <Reveal className="mt-16 text-center">
          <p className="font-serif text-3xl italic text-ink sm:text-4xl">«{t('home.motto')}»</p>
        </Reveal>
      </section>
    </>
  )
}
