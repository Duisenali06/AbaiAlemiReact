import { ArrowRight, Clock, Music2 } from 'lucide-react'
import { memo } from 'react'
import { Link } from 'react-router-dom'
import { useLang } from '../../i18n/LangContext'
import type { WorkSummary } from '../../types/models'
import { FavButton } from '../ui'

/** Карточка произведения в списке (memo — не перерисовывается при смене других карточек) */
export const WorkCard = memo(function WorkCard({ work }: { work: WorkSummary }) {
  const { t, l } = useLang()
  return (
    <article className="group relative flex h-full flex-col rounded-2xl border border-sand bg-paper p-6 shadow-sm transition hover:-translate-y-1 hover:border-gold/60 hover:shadow-lg">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="rounded-full bg-forest/10 px-2.5 py-1 font-semibold text-forest">{t(`type.${work.type}`)}</span>
        <span className="text-ink-soft">{work.year ?? t('common.undated')}</span>
      </div>
      <h2 className="mt-3 font-serif text-2xl font-semibold leading-snug">
        <Link to={`/works/${work.id}`} className="after:absolute after:inset-0 hover:text-forest">
          {l(work.title)}
        </Link>
      </h2>
      {work.subtitle && <p className="mt-1 text-sm italic text-gold">{l(work.subtitle)}</p>}
      <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-ink-soft">{l(work.summary)}</p>
      <div className="mt-4 flex flex-wrap gap-1.5">
        {work.themes.map((th) => (
          <span key={th} className="rounded-full bg-sand/70 px-2 py-0.5 text-[11px] text-ink-soft">
            {t(`theme.${th}`)}
          </span>
        ))}
      </div>
      <div className="mt-auto flex items-center justify-between gap-2 pt-5 text-xs text-ink-soft">
        <span className="inline-flex items-center gap-3">
          <span className="inline-flex items-center gap-1">
            <Clock size={13} /> {work.minutes} {t('common.minutes')}
          </span>
          <span>{t(`difficulty.${work.difficulty}`)}</span>
          {work.hasMedia && <Music2 size={14} className="text-gold" aria-label={t('work.media')} />}
        </span>
        <span className="relative z-10 flex items-center gap-2">
          <FavButton id={work.id} compact />
          <ArrowRight size={16} className="text-forest transition group-hover:translate-x-1" />
        </span>
      </div>
    </article>
  )
})
