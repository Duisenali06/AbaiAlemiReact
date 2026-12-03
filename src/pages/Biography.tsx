import { AnimatePresence, motion } from 'framer-motion'
import { Sparkles } from 'lucide-react'
import { useState } from 'react'
import { Kicker, PageHeader, Reveal } from '../components/ui'
import { abaiNumbers, bioPeriods } from '../data/bio'
import { useLang } from '../i18n/LangContext'

export default function Biography() {
  const { t, l } = useLang()
  const [activeId, setActiveId] = useState(bioPeriods[0].id)
  const active = bioPeriods.find((p) => p.id === activeId)!

  return (
    <>
      <PageHeader kicker={t('bio.kicker')} title={t('bio.title')} lead={t('bio.lead')} />

      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        {/* Временная шкала */}
        <div className="relative -mx-4 overflow-x-auto px-4 pb-2">
          <ol className="relative flex min-w-max gap-2 sm:gap-4">
            <div className="absolute left-0 right-0 top-[18px] h-px bg-gold/40" aria-hidden="true" />
            {bioPeriods.map((p) => {
              const isActive = p.id === activeId
              return (
                <li key={p.id}>
                  <button
                    type="button"
                    onClick={() => setActiveId(p.id)}
                    aria-pressed={isActive}
                    className="group relative flex w-32 flex-col items-center text-center sm:w-40"
                  >
                    <span
                      className={`relative z-10 grid h-9 w-9 place-items-center rounded-full border-2 transition ${
                        isActive ? 'border-forest bg-forest' : 'border-gold/60 bg-milk group-hover:border-forest'
                      }`}
                    >
                      <span className={`h-2 w-2 rounded-full ${isActive ? 'bg-gold-light' : 'bg-gold/60'}`} />
                    </span>
                    <span className={`mt-3 font-serif text-lg font-semibold ${isActive ? 'text-forest' : 'text-ink'}`}>{p.years}</span>
                    <span className="text-sm text-ink-soft">{l(p.title)}</span>
                  </button>
                </li>
              )
            })}
          </ol>
        </div>

        {/* История периода */}
        <AnimatePresence mode="wait">
          <motion.article
            key={active.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.35 }}
            className="mt-10 grid gap-8 rounded-3xl border border-sand bg-paper p-6 shadow-sm sm:p-10 md:grid-cols-[1.4fr_1fr]"
          >
            <div>
              <Kicker>{active.years}</Kicker>
              <h2 className="mt-2 font-serif text-4xl font-semibold">{l(active.title)}</h2>
              <p className="mt-5 text-lg leading-relaxed text-ink-soft">{l(active.text)}</p>
            </div>
            <aside className="rounded-2xl bg-milk p-6">
              <p className="flex items-center gap-2 font-semibold text-forest">
                <Sparkles size={18} /> {t('bio.facts')}
              </p>
              <ul className="mt-4 space-y-4">
                {active.facts.map((f, i) => (
                  <li key={i} className="border-l-2 border-gold pl-4 text-ink-soft">
                    {l(f)}
                  </li>
                ))}
              </ul>
            </aside>
          </motion.article>
        </AnimatePresence>
      </section>

      {/* Абай в цифрах */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6">
        <Reveal>
          <Kicker>{t('home.numbersKicker')}</Kicker>
        </Reveal>
        <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
          {abaiNumbers.map((n, i) => (
            <Reveal key={n.value} delay={i * 0.06} className="rounded-2xl bg-forest p-6 text-paper">
              <p className="font-serif text-4xl text-gold-light">{n.value}</p>
              <p className="mt-1 text-sm text-milk/80">{l(n.label)}</p>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  )
}
