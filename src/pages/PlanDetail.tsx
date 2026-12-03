import { ArrowLeft, CalendarDays, CheckCircle2, Clock, Pencil, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Button } from '../components/common/FormField'
import { Loader } from '../components/common/Loader'
import { Modal } from '../components/common/Modal'
import { ProgressBar } from '../components/common/ProgressBar'
import { EmptyState, ErrorState } from '../components/common/States'
import { LevelCard } from '../components/plans/LevelCard'
import { PlanStatusBadge } from '../components/plans/PlanCard'
import { PlanForm } from '../components/plans/PlanForm'
import { ReadingForm } from '../components/plans/ReadingForm'
import { WorkPicker } from '../components/plans/WorkPicker'
import { Kicker, Ornament } from '../components/ui'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { useMarathon } from '../hooks/useMarathon'
import { usePlans } from '../hooks/usePlans'
import { useReflections } from '../hooks/useReflections'
import { useWorksByIds } from '../hooks/useWorksByIds'
import { useLang } from '../i18n/LangContext'
import { authErrorKey } from '../services/authService'
import { levelFor } from '../services/levels'
import type { PlanInput, WorkSummary } from '../types/models'

export default function PlanDetail() {
  const { planId } = useParams()
  const { t, l, lang } = useLang()
  const toast = useToast()
  const { profile } = useAuth()
  const { items: reflections } = useReflections()
  const { plan, loading, error, progress, reflectionsById, addWork, removeWork, markRead } = useMarathon(planId, reflections)
  const { update } = usePlans()
  const { works } = useWorksByIds(plan?.workIds ?? [])
  const [readingId, setReadingId] = useState<string | null>(null)
  const [editing, setEditing] = useState(false)

  if (error) return <ErrorState error={error} />
  if (loading) return <Loader page />
  if (!plan || !progress)
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <h1 className="font-serif text-4xl">{t('plan.notFound')}</h1>
        <p className="mt-2 text-ink-soft">{t('common.notFoundId')}</p>
        <Link to="/plans" className="mt-6 inline-block rounded-full bg-forest px-6 py-3 text-paper">
          {t('plan.back')}
        </Link>
      </div>
    )

  const workById = new Map(works.map((w) => [w.id, w]))

  const onAdd = async (w: WorkSummary) => {
    try {
      await addWork(w)
      toast.success(t('work.addedToPlan', { name: plan.title }))
    } catch (e) {
      toast.error(t(authErrorKey(e)))
    }
  }

  const onRemove = async (workId: string) => {
    try {
      await removeWork(workId)
      toast.info(t('plan.removed'))
    } catch (e) {
      toast.error(t(authErrorKey(e)))
    }
  }

  const onRead = async (work: WorkSummary, text: string) => {
    const result = await markRead(work, text)
    setReadingId(null)
    toast.success(t('plan.xpGained', { n: result.points }))
    if (result.levelUp) toast.success(t('plan.levelUp', { level: t(levelFor(result.newXp).key) }))
    if (result.planCompleted) toast.success(t('plan.planCompleted'))
  }

  const onEdit = async (input: PlanInput) => {
    await update(plan.id, input)
    toast.success(t('plans.updated'))
    setEditing(false)
  }

  const deadline = new Date(`${plan.deadline}T00:00:00`).toLocaleDateString(lang === 'ru' ? 'ru-RU' : 'kk-KZ', { day: 'numeric', month: 'long', year: 'numeric' })

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Link to="/plans" className="inline-flex items-center gap-2 text-sm text-ink-soft hover:text-forest">
        <ArrowLeft size={16} /> {t('plan.back')}
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1.5fr_1fr]">
        <div>
          <header>
            <div className="flex flex-wrap items-center gap-3">
              <Kicker>{t('plans.kicker')}</Kicker>
              <PlanStatusBadge plan={plan} />
            </div>
            <div className="mt-3 flex items-start justify-between gap-3">
              <h1 className="font-serif text-4xl font-semibold leading-tight sm:text-5xl">{plan.title}</h1>
              <button type="button" onClick={() => setEditing(true)} className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-sand bg-paper hover:border-forest" aria-label={t('plans.edit')}>
                <Pencil size={16} />
              </button>
            </div>
            {plan.goal && <p className="mt-3 text-lg text-ink-soft">{plan.goal}</p>}
            <Ornament className="mt-5 text-gold" />
          </header>

          <section className="mt-8">
            <h2 className="font-serif text-3xl font-semibold">{t('plan.progress')}</h2>
            {plan.workIds.length === 0 ? (
              <div className="mt-4">
                <EmptyState text={t('plan.emptyWorks')} />
              </div>
            ) : (
              <ol className="mt-4 space-y-3">
                {plan.workIds.map((id) => {
                  const done = plan.completedIds.includes(id)
                  const work = workById.get(id)
                  const reflection = reflectionsById.get(id)
                  return (
                    <li key={id} className={`rounded-2xl border p-4 transition ${done ? 'border-forest/30 bg-forest/5' : 'border-sand bg-paper'}`}>
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-3">
                          {done ? <CheckCircle2 className="shrink-0 text-forest" size={22} /> : <span className="h-5 w-5 shrink-0 rounded-full border-2 border-sand" />}
                          <div className="min-w-0">
                            <Link to={`/works/${id}`} className="block truncate font-serif text-xl font-semibold hover:text-forest">
                              {l(plan.titles[id]) || id}
                            </Link>
                            <p className="text-xs text-ink-soft">
                              {plan.minutesById[id] ?? '—'} {t('common.minutes')}
                              {work && <> · {t(`difficulty.${work.difficulty}`)}</>}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {done ? (
                            <span className="text-sm font-medium text-forest">{t('plan.read')}</span>
                          ) : (
                            readingId !== id && (
                              <Button onClick={() => setReadingId(id)} disabled={!work}>
                                {t('plan.markRead')}
                              </Button>
                            )
                          )}
                          <button type="button" onClick={() => onRemove(id)} className="grid h-9 w-9 place-items-center rounded-full text-ink-soft hover:bg-red-50 hover:text-red-700" aria-label={t('plan.remove')} title={t('plan.remove')}>
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                      {done && reflection && (
                        <blockquote className="mt-3 border-l-2 border-gold pl-3 text-sm italic text-ink-soft">
                          {reflection.text}
                        </blockquote>
                      )}
                      {readingId === id && work && <ReadingForm initial={reflection?.text} onSubmit={(text) => onRead(work, text)} onCancel={() => setReadingId(null)} />}
                    </li>
                  )
                })}
              </ol>
            )}
          </section>

          <section className="mt-10">
            <h2 className="font-serif text-3xl font-semibold">{t('plan.addWorks')}</h2>
            <div className="mt-4">
              <WorkPicker inPlan={plan.workIds} onAdd={onAdd} />
            </div>
          </section>
        </div>

        <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border border-sand bg-paper p-6">
            <div className="flex items-end justify-between">
              <p className="font-serif text-5xl font-semibold text-forest">{progress.percent}%</p>
              <p className="text-sm text-ink-soft">{t('plan.readOf', { n: progress.done, total: progress.total })}</p>
            </div>
            <div className="mt-3">
              <ProgressBar value={progress.percent} label={t('plan.progress')} />
            </div>
            <dl className="mt-5 space-y-2 text-sm text-ink-soft">
              <div className="flex items-center gap-2">
                <CalendarDays size={15} /> {t('plan.deadline')}: <b className="text-ink">{deadline}</b>
                {plan.status === 'active' && progress.daysLeft >= 0 && <span>({t('plans.daysLeft', { n: progress.daysLeft })})</span>}
              </div>
              <div className="flex items-center gap-2">
                <Clock size={15} /> {t('plan.totalMinutes', { n: progress.totalMinutes })} · {t('plan.daily', { n: plan.dailyMinutes })}
              </div>
            </dl>
            {progress.daysNeeded > 0 && (
              <p className={`mt-4 rounded-xl px-3 py-2 text-sm ${progress.daysLeft >= 0 && progress.daysNeeded > progress.daysLeft ? 'bg-red-50 text-red-800' : 'bg-sand/60 text-ink-soft'}`}>
                {t('plan.forecast', { n: progress.daysNeeded })}
              </p>
            )}
          </div>
          <LevelCard xp={profile?.xp ?? 0} />
        </aside>
      </div>

      <Modal open={editing} title={t('plans.edit')} onClose={() => setEditing(false)}>
        {editing && <PlanForm initial={plan} onSubmit={onEdit} onCancel={() => setEditing(false)} />}
      </Modal>
    </div>
  )
}
