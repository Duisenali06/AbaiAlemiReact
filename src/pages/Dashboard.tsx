import { Award, BookCheck, Clock, Library, ListChecks, MessageSquareQuote } from 'lucide-react'
import { useMemo, useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { BarList, type BarItem } from '../components/dashboard/BarList'
import { StatCard } from '../components/dashboard/StatCard'
import { Loader } from '../components/common/Loader'
import { ProgressBar } from '../components/common/ProgressBar'
import { ErrorState } from '../components/common/States'
import { PageHeader } from '../components/ui'
import { PERIODS, THEMES, WORK_TYPES } from '../constants/catalog'
import { useAuth } from '../context/AuthContext'
import { useFavorites } from '../context/FavoritesContext'
import { useFetch } from '../hooks/useFetch'
import { usePlans, usePlansSummary } from '../hooks/usePlans'
import { useReflections } from '../hooks/useReflections'
import { useLang } from '../i18n/LangContext'
import type { UiKey } from '../i18n/ui'
import { levelFor } from '../services/levels'
import { planProgress } from '../services/plansService'
import { getCatalogStats } from '../services/worksService'

type Scope = 'all' | 'mine'

function Panel({ title, hint, children, action }: { title: string; hint?: string; children: ReactNode; action?: ReactNode }) {
  return (
    <section className="rounded-3xl border border-sand bg-paper p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="font-serif text-2xl font-semibold">{title}</h2>
          {hint && <p className="text-xs text-ink-soft">{hint}</p>}
        </div>
        {action}
      </div>
      <div className="mt-4">{children}</div>
    </section>
  )
}

export default function Dashboard() {
  const { t } = useLang()
  const navigate = useNavigate()
  const { profile } = useAuth()
  const { ids: favIds } = useFavorites()
  const { plans } = usePlans()
  const summary = usePlansSummary(plans)
  const { items: reflections } = useReflections()
  const stats = useFetch('stats', (signal, force) => getCatalogStats({ signal, force }))

  // Интерактивный фильтр: весь каталог или только моя активность
  const [scope, setScope] = useState<Scope>('all')

  // Разбивки «моей активности» считаются из моих мыслей (тип и темы хранятся в записи)
  const mine = useMemo(() => {
    const byTheme: Record<string, number> = {}
    const byType: Record<string, number> = {}
    for (const r of reflections) {
      r.themes.forEach((th) => (byTheme[th] = (byTheme[th] ?? 0) + 1))
      if (r.workType) byType[r.workType] = (byType[r.workType] ?? 0) + 1
    }
    const avgLength = reflections.length ? Math.round(reflections.reduce((s, r) => s + r.text.length, 0) / reflections.length) : 0
    return { byTheme, byType, avgLength }
  }, [reflections])

  if (stats.error) return <ErrorState error={stats.error} onRetry={stats.refetch} />
  if (!stats.data) return <Loader page />

  const catalog = stats.data
  const xp = profile?.xp ?? 0
  const level = levelFor(xp)
  const readCount = profile?.readCount ?? summary.completedIds.length
  const coverage = Math.round((readCount / catalog.total) * 100)

  const source = scope === 'all' ? { byTheme: catalog.byTheme, byType: catalog.byType } : mine
  const themeItems: BarItem[] = THEMES.map((th) => ({ key: th, label: t(`theme.${th}`), value: (source.byTheme as Record<string, number>)[th] ?? 0, to: `/works?theme=${th}` }))
  const typeItems: BarItem[] = WORK_TYPES.map((ty) => ({ key: ty, label: t(`type.${ty}`), value: (source.byType as Record<string, number>)[ty] ?? 0, to: `/works?type=${ty}` }))
  const periodItems: BarItem[] = PERIODS.map((p) => ({ key: p, label: t(`period.${p}` as UiKey), value: catalog.byPeriod[p] ?? 0, to: `/works?period=${p}` }))
  const open = (item: BarItem) => item.to && navigate(item.to)

  const scopeSwitch = (
    <div className="flex rounded-full border border-sand bg-milk p-0.5 text-xs font-medium" role="group" aria-label={t('works.filters')}>
      {(['all', 'mine'] as Scope[]).map((s) => (
        <button key={s} type="button" aria-pressed={scope === s} onClick={() => setScope(s)} className={`rounded-full px-3 py-1.5 transition ${scope === s ? 'bg-forest text-paper' : 'text-ink-soft hover:text-forest'}`}>
          {t(s === 'all' ? 'dash.scopeAll' : 'dash.scopeMine')}
        </button>
      ))}
    </div>
  )

  return (
    <>
      <PageHeader kicker={t('dash.kicker')} title={t('dash.title')} lead={t('dash.lead')} />
      <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6">
        {/* 6 вычисляемых показателей */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-6">
          <StatCard icon={<Library size={22} />} label={t('dash.catalog')} value={catalog.total} sub={`${t('work.media')}: ${catalog.withMedia}`} to="/works" />
          <StatCard icon={<Clock size={22} />} label={t('dash.hours')} value={t('dash.hoursValue', { n: Math.round(catalog.totalMinutes / 6) / 10 })} sub={`≈ ${catalog.avgMinutes} ${t('common.minutes')}`} />
          <StatCard icon={<BookCheck size={22} />} label={t('dash.readByMe')} value={readCount} sub={t('dash.coverage', { n: coverage })} to="/plans" />
          <StatCard icon={<Award size={22} />} label={t('dash.xp')} value={xp} sub={t(level.key)} to="/profile" />
          <StatCard icon={<ListChecks size={22} />} label={t('dash.activePlans')} value={summary.active} sub={t('dash.plansDone', { n: summary.done })} to="/plans" />
          <StatCard icon={<MessageSquareQuote size={22} />} label={t('dash.reflections')} value={reflections.length} sub={t('dash.avgLength', { n: mine.avgLength })} to="/profile/reflections" />
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Panel title={t('dash.byTheme')} hint={t('dash.clickHint')} action={scopeSwitch}>
            <BarList items={themeItems} onSelect={open} emptyText={t('dash.mineEmpty')} />
          </Panel>
          <Panel title={t('dash.byType')} hint={t('dash.clickHint')} action={scopeSwitch}>
            <BarList items={typeItems} onSelect={open} emptyText={t('dash.mineEmpty')} />
          </Panel>
          <Panel title={t('dash.byPeriod')} hint={`${t('dash.scopeAll')} · ${t('dash.clickHint')}`}>
            <BarList items={periodItems} onSelect={open} emptyText={t('dash.noData')} />
          </Panel>
          <Panel title={t('dash.plansProgress')}>
            {plans.length === 0 ? (
              <p className="py-8 text-center text-sm text-ink-soft">
                {t('plans.empty')}{' '}
                <Link to="/plans?new=1" className="font-semibold text-forest hover:underline">
                  {t('plans.new')}
                </Link>
              </p>
            ) : (
              <ul className="space-y-3">
                {plans.slice(0, 6).map((p) => {
                  const pr = planProgress(p)
                  return (
                    <li key={p.id}>
                      <Link to={`/plans/${p.id}`} className="block rounded-xl px-2 py-2 transition hover:bg-sand/60">
                        <div className="mb-1.5 flex justify-between gap-3 text-sm">
                          <span className="truncate font-medium text-ink">{p.title}</span>
                          <span className="tabular-nums text-ink-soft">
                            {pr.done}/{pr.total} · {pr.percent}%
                          </span>
                        </div>
                        <ProgressBar value={pr.percent} label={p.title} />
                      </Link>
                    </li>
                  )
                })}
              </ul>
            )}
            <p className="mt-4 text-xs text-ink-soft">
              {t('dash.favorites')}: {favIds.length}
            </p>
          </Panel>
        </div>
      </div>
    </>
  )
}
