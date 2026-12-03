import { ArrowLeft, ArrowRight, BookOpenText, Lightbulb, MessageCircle, Play, Quote } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Loader } from '../components/common/Loader'
import { ErrorState } from '../components/common/States'
import { AddToPlanButton } from '../components/plans/AddToPlanButton'
import { FavButton, InterpretationNote, Kicker, Ornament, Reflection, Reveal } from '../components/ui'
import { useWork } from '../hooks/useWorks'
import { useLang } from '../i18n/LangContext'
import type { UiKey } from '../i18n/ui'
import type { Work } from '../types/models'

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2.5">
      <dt className="text-sm text-ink-soft">{label}</dt>
      <dd className="text-right text-sm font-medium text-ink">{children}</dd>
    </div>
  )
}

/** Сведения о произведении — 9 полей из API */
function Facts({ work }: { work: Work }) {
  const { t, l } = useLang()
  return (
    <section className="rounded-2xl border border-sand bg-paper p-6">
      <Kicker>{t('work.details')}</Kicker>
      <dl className="mt-2 divide-y divide-sand">
        <Fact label={t('work.type')}>{t(`type.${work.type}`)}</Fact>
        <Fact label={t('work.year')}>{work.year ?? t('common.undated')}</Fact>
        <Fact label={t('work.period')}>{t(`period.${work.period}` as UiKey)}</Fact>
        <Fact label={t('work.themes')}>{work.themes.map((th) => t(`theme.${th}`)).join(', ')}</Fact>
        <Fact label={t('work.difficulty')}>{t(`difficulty.${work.difficulty}`)}</Fact>
        <Fact label={t('work.minutes')}>
          {work.minutes} {t('common.minutes')}
        </Fact>
        <Fact label={t('work.media')}>{work.hasMedia ? t('work.yes') : t('work.no')}</Fact>
        {work.translatedFrom && (
          <Fact label={t('work.translatedFrom')}>
            {l(work.translatedFrom.author)}, «{work.translatedFrom.title}»
          </Fact>
        )}
        <Fact label={t('work.position')}>№ {work.position}</Fact>
      </dl>
    </section>
  )
}

function Video({ work }: { work: Work }) {
  const { t } = useLang()
  const [play, setPlay] = useState(false)
  if (!work.youtube) return null
  return (
    <div className="overflow-hidden rounded-2xl bg-forest-dark p-3">
      <div className="aspect-video w-full overflow-hidden rounded-xl bg-black">
        {play ? (
          <iframe
            className="h-full w-full"
            src={`https://www.youtube-nocookie.com/embed/${work.youtube}?autoplay=1&rel=0`}
            title={work.title.kz}
            allow="autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <button type="button" onClick={() => setPlay(true)} className="group relative h-full w-full" aria-label={t('music.play')}>
            <img src={`https://i.ytimg.com/vi/${work.youtube}/hqdefault.jpg`} alt="" className="h-full w-full object-cover opacity-70 transition group-hover:opacity-90" />
            <span className="absolute inset-0 grid place-items-center">
              <span className="inline-flex items-center gap-2 rounded-full bg-gold-light px-6 py-3 font-medium text-forest-dark shadow-lg">
                <Play size={18} /> {t('music.play')}
              </span>
            </span>
          </button>
        )}
      </div>
      {work.performer && (
        <p className="mt-2 px-1 text-xs text-milk/60">
          {t('music.performer')}: {work.performer}
        </p>
      )}
    </div>
  )
}

export default function WorkDetail() {
  const { id } = useParams()
  const { t, l } = useLang()
  const [reading, setReading] = useState(false)
  const { data: work, error, loading, refetch } = useWork(id)

  if (error) return <ErrorState error={error} onRetry={refetch} notFoundTitle={t('work.notFound')} />
  // пока грузится новое произведение, не показываем предыдущее
  if (loading || !work || work.id !== id) return <Loader page />

  const isWord = work.type === 'word'
  const hasText = !!work.text
  const question = work.question ? l(work.question) : t('poems.question')

  return (
    <article className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link to="/works" className="inline-flex items-center gap-2 text-sm text-ink-soft hover:text-forest">
          <ArrowLeft size={16} /> {t('work.toCatalog')}
        </Link>
        <div className="flex flex-wrap gap-2">
          {hasText && !isWord && (
            <button
              type="button"
              onClick={() => setReading((v) => !v)}
              aria-pressed={reading}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm transition ${reading ? 'border-ink bg-ink text-paper' : 'border-sand bg-paper text-ink-soft hover:text-forest'}`}
            >
              <BookOpenText size={16} /> <span className="hidden sm:inline">{t('poems.readingMode')}</span>
            </button>
          )}
          <AddToPlanButton work={work} />
          <FavButton id={work.id} />
        </div>
      </div>

      <header className={`mt-8 ${reading ? 'text-center' : ''}`}>
        <Kicker>
          {t(`type.${work.type}`)} · {work.year ?? t('common.undated')}
        </Kicker>
        <h1 className="mt-3 font-serif text-4xl font-semibold leading-tight sm:text-6xl">{l(work.title)}</h1>
        {work.subtitle && <p className="mt-3 font-serif text-2xl italic text-ink-soft">{l(work.subtitle)}</p>}
        <Ornament className={`mt-5 text-gold ${reading ? 'mx-auto' : ''}`} />
      </header>

      <div className={`mt-8 grid gap-8 ${reading ? '' : 'lg:grid-cols-[1.4fr_1fr]'}`}>
        <div className="space-y-6">
          {/* Оригинальный текст */}
          {hasText &&
            (isWord ? (
              <Reveal>
                <section className="rounded-3xl bg-forest p-6 text-paper sm:p-8">
                  <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-gold-light">
                    <Quote size={14} /> {t('common.original')}
                  </p>
                  <p className="mt-4 font-serif text-2xl leading-relaxed">{work.text}</p>
                  <p className="mt-4 text-xs text-milk/60">{t('common.excerptNote')}</p>
                </section>
              </Reveal>
            ) : (
              <section className={`rounded-3xl bg-paper p-6 shadow-sm sm:p-10 ${reading ? 'mx-auto w-full max-w-2xl text-center' : ''}`}>
                <p className="text-xs uppercase tracking-wider text-ink-soft">{t('common.original')}</p>
                <div className={`poem-text mt-6 text-ink ${reading ? 'text-2xl' : ''}`}>{work.text}</div>
                <p className="mt-8 text-xs text-ink-soft/80">{t('common.excerptNote')}</p>
              </section>
            ))}

          {!reading && (
            <>
              {work.simple && (
                <section className="rounded-3xl border border-sand bg-paper p-6 sm:p-8">
                  <p className="flex items-center gap-2 font-semibold text-forest">
                    <MessageCircle size={18} /> {t('common.simple')}
                  </p>
                  <p className="mt-3 text-lg leading-relaxed text-ink-soft">{l(work.simple)}</p>
                </section>
              )}
              {work.modern && (
                <section className="rounded-3xl border border-gold/40 bg-gold/10 p-6 sm:p-8">
                  <p className="flex items-center gap-2 font-semibold text-gold">
                    <Lightbulb size={18} /> {t('common.modern')}
                  </p>
                  <p className="mt-3 text-lg leading-relaxed text-ink">{l(work.modern)}</p>
                </section>
              )}
              {!isWord && (
                <section className="rounded-3xl border border-sand bg-paper p-6 sm:p-8">
                  <Kicker>{t('common.summary')}</Kicker>
                  <p className="mt-2 text-lg text-ink-soft">{l(work.summary)}</p>
                  {work.idea && (
                    <div className="mt-5 border-t border-sand pt-5">
                      <Kicker>{t('common.idea')}</Kicker>
                      <p className="mt-2 font-serif text-xl text-ink">{l(work.idea)}</p>
                    </div>
                  )}
                  {work.history && (
                    <div className="mt-5 border-t border-sand pt-5">
                      <Kicker>{t('music.history')}</Kicker>
                      <p className="mt-2 text-ink-soft">{l(work.history)}</p>
                    </div>
                  )}
                </section>
              )}
              {!hasText && !isWord && <InterpretationNote text={t('work.annotationNote')} />}
            </>
          )}
        </div>

        {!reading && (
          <aside className="space-y-6">
            <Video work={work} />
            <Facts work={work} />
            {work.note && <InterpretationNote text={l(work.note)} />}
            {work.glossary && work.glossary.length > 0 && (
              <section className="rounded-2xl border border-sand bg-paper p-6">
                <Kicker>{t('common.glossary')}</Kicker>
                <dl className="mt-3 divide-y divide-sand">
                  {work.glossary.map((g) => (
                    <div key={g.word} className="py-3">
                      <dt className="font-serif text-lg font-semibold text-forest">{g.word}</dt>
                      <dd className="text-sm text-ink-soft">{l(g.meaning)}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            )}
            {(work.simple || work.idea) && <InterpretationNote />}
          </aside>
        )}
      </div>

      {!reading && (
        <div className="mt-10">
          <Reflection work={work} question={question} />
        </div>
      )}

      <nav className="mt-12 flex justify-between gap-4 border-t border-sand pt-6 text-sm">
        {work.prevId ? (
          <Link to={`/works/${work.prevId}`} className="inline-flex items-center gap-2 text-ink-soft hover:text-forest">
            <ArrowLeft size={16} /> {t('work.prev')}
          </Link>
        ) : (
          <span />
        )}
        {work.nextId && (
          <Link to={`/works/${work.nextId}`} className="inline-flex items-center gap-2 text-ink-soft hover:text-forest">
            {t('work.next')} <ArrowRight size={16} />
          </Link>
        )}
      </nav>
    </article>
  )
}
