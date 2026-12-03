import { CalendarDays, CheckCircle2, Pencil, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useLang } from '../../i18n/LangContext'
import { planProgress } from '../../services/plansService'
import type { Plan } from '../../types/models'
import { ProgressBar } from '../common/ProgressBar'

export function PlanStatusBadge({ plan }: { plan: Plan }) {
  const { t } = useLang()
  const { overdue } = planProgress(plan)
  if (plan.status === 'completed')
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-forest px-2.5 py-1 text-xs font-semibold text-paper">
        <CheckCircle2 size={12} /> {t('plans.done')}
      </span>
    )
  if (overdue) return <span className="rounded-full bg-red-100 px-2.5 py-1 text-xs font-semibold text-red-800">{t('plans.overdue')}</span>
  return <span className="rounded-full bg-gold/15 px-2.5 py-1 text-xs font-semibold text-gold">{t('plans.active')}</span>
}

export function PlanCard({ plan, onEdit, onDelete }: { plan: Plan; onEdit: () => void; onDelete: () => void }) {
  const { t, lang } = useLang()
  const p = planProgress(plan)
  const deadline = new Date(`${plan.deadline}T00:00:00`).toLocaleDateString(lang === 'ru' ? 'ru-RU' : 'kk-KZ', { day: 'numeric', month: 'long' })
  return (
    <article className="relative flex h-full flex-col rounded-2xl border border-sand bg-paper p-6 shadow-sm transition hover:border-gold/60 hover:shadow-lg">
      <div className="flex items-start justify-between gap-3">
        <PlanStatusBadge plan={plan} />
        <div className="relative z-10 flex gap-1">
          <button type="button" onClick={onEdit} className="grid h-8 w-8 place-items-center rounded-full text-ink-soft hover:bg-sand hover:text-forest" aria-label={`${t('common.edit')}: ${plan.title}`}>
            <Pencil size={15} />
          </button>
          <button type="button" onClick={onDelete} className="grid h-8 w-8 place-items-center rounded-full text-ink-soft hover:bg-red-50 hover:text-red-700" aria-label={`${t('common.delete')}: ${plan.title}`}>
            <Trash2 size={15} />
          </button>
        </div>
      </div>
      <h2 className="mt-3 font-serif text-2xl font-semibold leading-snug">
        <Link to={`/plans/${plan.id}`} className="after:absolute after:inset-0 hover:text-forest">
          {plan.title}
        </Link>
      </h2>
      {plan.goal && <p className="mt-2 line-clamp-2 text-sm text-ink-soft">{plan.goal}</p>}
      <div className="mt-auto pt-5">
        <div className="mb-2 flex justify-between text-xs text-ink-soft">
          <span>{t('plan.readOf', { n: p.done, total: p.total })}</span>
          <span className="font-semibold text-forest">{p.percent}%</span>
        </div>
        <ProgressBar value={p.percent} label={t('plan.progress')} />
        <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-ink-soft">
          <CalendarDays size={13} /> {deadline}
          {plan.status === 'active' && p.daysLeft >= 0 && <> · {t('plans.daysLeft', { n: p.daysLeft })}</>}
        </p>
      </div>
    </article>
  )
}
