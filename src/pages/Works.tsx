import { RefreshCw } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { CardSkeletons } from '../components/common/Loader'
import { Pagination } from '../components/common/Pagination'
import { EmptyState, ErrorState } from '../components/common/States'
import { PageHeader, Reveal } from '../components/ui'
import { SearchBox } from '../components/works/SearchBox'
import { WorkCard } from '../components/works/WorkCard'
import { WorksFilters } from '../components/works/WorksFilters'
import { useDebounce } from '../hooks/useDebounce'
import { useWorks, useWorksQuery } from '../hooks/useWorks'
import { useLang } from '../i18n/LangContext'
import { invalidateWorks, PAGE_SIZES } from '../services/worksService'
import type { SortField } from '../types/models'

const SORTS: SortField[] = ['default', 'year', 'title', 'minutes', 'difficulty']

export default function Works() {
  const { t } = useLang()
  const { query, update, reset, activeFilters } = useWorksQuery()
  const { data, error, loading, refreshing, refetch } = useWorks(query)

  // Локальное состояние поля ввода; в URL попадает только «успокоившееся» значение
  const [text, setText] = useState(query.q)
  const debounced = useDebounce(text, 400)

  // URL → поле (кнопки назад/вперёд, сброс фильтров)
  const lastUrlQ = useRef(query.q)
  useEffect(() => {
    if (query.q !== lastUrlQ.current) {
      lastUrlQ.current = query.q
      setText(query.q)
    }
  }, [query.q])

  // поле → URL: срабатывает только когда «успокоилось» само поле и значение
  // действительно отличается от URL — одинаковый запрос повторно не отправляется
  useEffect(() => {
    const q = debounced.trim()
    if (q !== lastUrlQ.current.trim()) {
      lastUrlQ.current = q
      update({ q })
    }
  }, [debounced, update])

  const onRefresh = () => {
    invalidateWorks()
    refetch()
  }

  return (
    <>
      <PageHeader kicker={t('works.kicker')} title={t('works.title')} lead={t('works.lead')} />

      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="flex-1">
            <SearchBox value={text} onChange={setText} placeholder={t('works.search')} busy={text.trim() !== debounced.trim() || refreshing} />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <label className="sr-only" htmlFor="sort">
              {t('sort.label')}
            </label>
            <select
              id="sort"
              value={query.sort}
              onChange={(e) => update({ sort: e.target.value as SortField })}
              className="rounded-full border border-sand bg-paper px-4 py-3 text-sm outline-none focus:border-forest"
            >
              {SORTS.map((s) => (
                <option key={s} value={s}>
                  {t(`sort.${s}`)}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => update({ order: query.order === 'asc' ? 'desc' : 'asc' })}
              className="rounded-full border border-sand bg-paper px-4 py-3 text-sm hover:border-forest"
              aria-label={t(query.order === 'asc' ? 'order.asc' : 'order.desc')}
              title={t(query.order === 'asc' ? 'order.asc' : 'order.desc')}
            >
              {query.order === 'asc' ? '↑' : '↓'}
            </button>
            <button type="button" onClick={onRefresh} className="grid h-11 w-11 place-items-center rounded-full border border-sand bg-paper hover:border-forest" title={t('works.refresh')} aria-label={t('works.refresh')}>
              <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''} />
            </button>
          </div>
        </div>

        <div className="mt-4">
          <WorksFilters query={query} activeCount={activeFilters} onChange={update} onReset={reset} />
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-sm text-ink-soft">
          <p aria-live="polite">{data && t('works.found', { n: data.meta.total })}</p>
          <label className="inline-flex items-center gap-2">
            {t('works.pageSize')}
            <select value={query.limit} onChange={(e) => update({ limit: Number(e.target.value) })} className="rounded-full border border-sand bg-paper px-3 py-1.5 outline-none focus:border-forest">
              {PAGE_SIZES.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className={`mt-6 transition-opacity ${refreshing ? 'opacity-60' : ''}`}>
          {error ? (
            <ErrorState error={error} onRetry={refetch} />
          ) : loading || !data ? (
            <CardSkeletons count={Math.min(query.limit, 6)} />
          ) : data.data.length === 0 ? (
            <EmptyState
              text={t('works.empty')}
              action={
                <button type="button" onClick={reset} className="rounded-full bg-forest px-5 py-2.5 text-sm text-paper hover:bg-forest-dark">
                  {t('filter.reset')}
                </button>
              }
            />
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {data.data.map((w, i) => (
                <Reveal key={w.id} delay={(i % 3) * 0.05}>
                  <WorkCard work={w} />
                </Reveal>
              ))}
            </div>
          )}
        </div>

        {data && (
          <Pagination
            page={data.meta.page}
            totalPages={data.meta.totalPages}
            onChange={(page) => {
              update({ page })
              window.scrollTo({ top: 0, behavior: 'smooth' })
            }}
          />
        )}
      </section>
    </>
  )
}
