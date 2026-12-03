import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, BookOpen, Check, Compass, GraduationCap, Smartphone } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { InterpretationNote, Kicker, PageHeader, Reflection } from '../components/ui'
import { todayTopics, type TodayTopic } from '../data/extra'
import { useWork } from '../hooks/useWorks'
import { useLang } from '../i18n/LangContext'

const icons: Record<TodayTopic['icon'], typeof BookOpen> = {
  graduation: GraduationCap,
  smartphone: Smartphone,
  book: BookOpen,
  compass: Compass,
}

export default function Today() {
  const { t, l } = useLang()
  const [activeId, setActiveId] = useState(todayTopics[0].id)
  const topic = todayTopics.find((x) => x.id === activeId)!
  // мысль сохраняется к исходному произведению темы (загружается из API)
  const sourceId = topic.sourceLink.split('/').pop()
  const { data: source } = useWork(sourceId)

  return (
    <>
      <PageHeader kicker={t('today.kicker')} title={t('today.title')} lead={t('today.lead')} />

      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <InterpretationNote text={t('today.disclaimer')} />

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {todayTopics.map((tp) => {
            const Icon = icons[tp.icon]
            const active = tp.id === activeId
            return (
              <button
                key={tp.id}
                type="button"
                onClick={() => setActiveId(tp.id)}
                aria-pressed={active}
                className={`flex flex-col rounded-2xl border p-5 text-left transition ${
                  active ? 'border-forest bg-forest text-paper shadow-lg' : 'border-sand bg-paper hover:border-gold/60'
                }`}
              >
                <Icon size={26} strokeWidth={1.5} className={active ? 'text-gold-light' : 'text-forest'} />
                <span className="mt-6 font-serif text-xl font-semibold leading-snug">{l(tp.title)}</span>
                <span className={`mt-1 text-sm ${active ? 'text-milk/80' : 'text-ink-soft'}`}>{l(tp.teaser)}</span>
              </button>
            )
          })}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={topic.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.35 }}
            className="mt-10 space-y-6"
          >
            <h2 className="font-serif text-4xl font-semibold sm:text-5xl">{l(topic.title)}</h2>

            <div className="grid gap-6 md:grid-cols-2">
              <section className="rounded-3xl bg-forest p-6 text-paper sm:p-8">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-light">{t('today.abaiSays')}</p>
                <p className="mt-4 font-serif text-2xl leading-relaxed">{l(topic.abai)}</p>
                <Link to={topic.sourceLink} className="mt-5 inline-flex items-center gap-2 text-sm text-gold-light hover:underline">
                  {t('today.source')}: {l(topic.source)} <ArrowRight size={14} />
                </Link>
              </section>
              <section className="rounded-3xl border border-gold/40 bg-gold/10 p-6 sm:p-8">
                <Kicker>{t('today.today')}</Kicker>
                <p className="mt-4 text-lg leading-relaxed text-ink">{l(topic.today)}</p>
              </section>
            </div>

            <section className="rounded-3xl border border-sand bg-paper p-6 sm:p-8">
              <Kicker>{t('today.try')}</Kicker>
              <ul className="mt-4 grid gap-3 sm:grid-cols-3">
                {topic.tips.map((tip, i) => (
                  <li key={i} className="flex gap-3 rounded-2xl bg-milk p-4 text-ink-soft">
                    <Check size={18} className="mt-0.5 shrink-0 text-forest" />
                    {l(tip)}
                  </li>
                ))}
              </ul>
            </section>

            {source && source.id === sourceId && <Reflection work={source} question={l(topic.teaser)} />}
          </motion.div>
        </AnimatePresence>
      </section>
    </>
  )
}
