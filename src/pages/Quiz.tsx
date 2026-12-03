import { AnimatePresence, motion } from 'framer-motion'
import { Award, CheckCircle2, RotateCcw, XCircle } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Ornament, PageHeader } from '../components/ui'
import { quiz } from '../data/extra'
import { useQuizBest } from '../hooks/useQuizBest'
import { useLang } from '../i18n/LangContext'

type Stage = 'intro' | 'play' | 'result'

export default function Quiz() {
  const { t, l } = useLang()
  const [stage, setStage] = useState<Stage>('intro')
  const [index, setIndex] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const [correct, setCorrect] = useState(0)
  const { best, submit } = useQuizBest()

  const q = quiz[index]
  const isLast = index === quiz.length - 1
  const score = Math.round((correct / quiz.length) * 100)

  const start = () => {
    setStage('play')
    setIndex(0)
    setPicked(null)
    setCorrect(0)
  }

  const pick = (i: number) => {
    if (picked !== null) return
    setPicked(i)
    if (i === q.answer) setCorrect((c) => c + 1)
  }

  const next = () => {
    if (isLast) {
      submit(score)
      setStage('result')
    } else {
      setIndex((i) => i + 1)
      setPicked(null)
    }
  }

  const level = score >= 85 ? 3 : score >= 50 ? 2 : 1
  const levelTitle = t(`quiz.level${level}` as 'quiz.level1')
  const levelText = t(`quiz.text${level}` as 'quiz.text1')

  return (
    <>
      <PageHeader kicker={t('quiz.kicker')} title={t('quiz.title')} lead={t('quiz.lead')} />

      <section className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
        <AnimatePresence mode="wait">
          {stage === 'intro' && (
            <motion.div key="intro" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="rounded-3xl bg-paper p-10 text-center shadow-sm">
              <Award className="mx-auto text-gold" size={48} strokeWidth={1.5} />
              <p className="mt-4 font-serif text-3xl">
                {quiz.length} {t('quiz.count')}
              </p>
              <p className="mt-2 text-sm text-ink-soft">
                {t('quiz.level1')} · {t('quiz.level2')} · {t('quiz.level3')}
              </p>
              {best > 0 && (
                <p className="mt-2 text-sm text-ink-soft">
                  {t('quiz.best')}: <b className="text-forest">{best}/100</b>
                </p>
              )}
              <button type="button" onClick={start} className="mt-8 rounded-full bg-forest px-8 py-3 font-medium text-paper hover:bg-forest-dark">
                {t('quiz.start')}
              </button>
            </motion.div>
          )}

          {stage === 'play' && (
            <motion.div key={`q${index}`} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.3 }}>
              <div className="flex items-center justify-between text-sm text-ink-soft">
                <span>
                  {t('quiz.question')} {index + 1} {t('quiz.of')} {quiz.length}
                </span>
                <span>✓ {correct}</span>
              </div>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-sand">
                <div className="h-full bg-forest transition-all" style={{ width: `${((index + (picked !== null ? 1 : 0)) / quiz.length) * 100}%` }} />
              </div>

              <h2 className="mt-8 font-serif text-3xl font-semibold leading-snug">{l(q.q)}</h2>
              <div className="mt-6 grid gap-3">
                {q.options.map((opt, i) => {
                  const state =
                    picked === null ? 'idle' : i === q.answer ? 'right' : i === picked ? 'wrong' : 'dim'
                  return (
                    <button
                      key={i}
                      type="button"
                      onClick={() => pick(i)}
                      disabled={picked !== null}
                      className={`flex items-center justify-between rounded-2xl border px-5 py-4 text-left text-lg transition ${
                        state === 'idle'
                          ? 'border-sand bg-paper hover:border-forest'
                          : state === 'right'
                            ? 'border-forest bg-forest text-paper'
                            : state === 'wrong'
                              ? 'border-red-700/40 bg-red-50 text-red-900'
                              : 'border-sand bg-paper opacity-50'
                      }`}
                    >
                      {l(opt)}
                      {state === 'right' && <CheckCircle2 size={20} />}
                      {state === 'wrong' && <XCircle size={20} />}
                    </button>
                  )
                })}
              </div>

              {picked !== null && (
                <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-6 rounded-2xl bg-sand/60 p-4">
                  <p className="font-semibold">{picked === q.answer ? t('quiz.correct') : t('quiz.wrong')}</p>
                  <p className="text-ink-soft">{l(q.explain)}</p>
                  <button type="button" onClick={next} className="mt-4 rounded-full bg-forest px-6 py-2.5 font-medium text-paper hover:bg-forest-dark">
                    {isLast ? t('quiz.finish') : t('quiz.next')}
                  </button>
                </motion.div>
              )}
            </motion.div>
          )}

          {stage === 'result' && (
            <motion.div key="result" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="overflow-hidden rounded-3xl bg-forest text-center text-paper shadow-xl">
              <div className="ornament-bg px-8 py-12">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-light">{t('quiz.kicker')}</p>
                <p className="mt-4 font-serif text-4xl">{levelTitle}</p>
                <p className="mt-6 font-serif text-7xl text-gold-light">
                  {score}
                  <span className="text-3xl text-milk/60">/100</span>
                </p>
                <Ornament className="mx-auto mt-6 text-gold-light" />
                <p className="mx-auto mt-6 max-w-md text-milk/90">{levelText}</p>
                <div className="mt-8 flex flex-wrap justify-center gap-3">
                  <button type="button" onClick={start} className="inline-flex items-center gap-2 rounded-full bg-gold-light px-6 py-3 font-medium text-forest-dark hover:bg-gold">
                    <RotateCcw size={18} /> {t('quiz.again')}
                  </button>
                  <Link to="/works?type=word" className="rounded-full border border-white/30 px-6 py-3 font-medium hover:bg-white/10">
                    {t('nav.words')}
                  </Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>
    </>
  )
}
