/**
 * Сервис основной сущности «Произведения».
 * Строит query-строку из WorksQuery и вызывает API. Фильтрация, поиск,
 * сортировка и пагинация выполняются на сервере (api/_lib/works.js).
 */
import type { CatalogStats, Paginated, Work, WorksQuery, WorkSummary } from '../types/models'
import { apiGet, invalidateApiCache, type GetOptions } from './apiClient'

const BASE = '/api'

export const DEFAULT_QUERY: WorksQuery = {
  q: '',
  type: [],
  theme: [],
  period: [],
  difficulty: [],
  maxMinutes: null,
  media: false,
  popular: false,
  sort: 'default',
  order: 'asc',
  page: 1,
  limit: 12,
}

export const PAGE_SIZES = [6, 12, 24, 48] as const

/** WorksQuery → стабильная строка запроса (только непустые параметры, всегда в одном порядке) */
export function toSearchString(query: WorksQuery, lang?: string): string {
  const p = new URLSearchParams()
  if (query.q.trim()) p.set('q', query.q.trim())
  if (query.type.length) p.set('type', query.type.join(','))
  if (query.theme.length) p.set('theme', query.theme.join(','))
  if (query.period.length) p.set('period', query.period.join(','))
  if (query.difficulty.length) p.set('difficulty', query.difficulty.join(','))
  if (query.maxMinutes) p.set('maxMinutes', String(query.maxMinutes))
  if (query.media) p.set('media', 'true')
  if (query.popular) p.set('popular', 'true')
  if (query.sort !== 'default') p.set('sort', query.sort)
  if (query.order !== 'asc') p.set('order', query.order)
  if (query.page !== 1) p.set('page', String(query.page))
  if (query.limit !== DEFAULT_QUERY.limit) p.set('limit', String(query.limit))
  if (lang && query.sort === 'title') p.set('lang', lang)
  return p.toString()
}

export const worksListUrl = (query: WorksQuery, lang?: string) => {
  const qs = toSearchString(query, lang)
  return `${BASE}/works${qs ? `?${qs}` : ''}`
}

export function getWorks(url: string, opts?: GetOptions) {
  return apiGet<Paginated<WorkSummary>>(url, opts)
}

export function getWork(id: string, opts?: GetOptions) {
  return apiGet<Work>(`${BASE}/works/${encodeURIComponent(id)}`, { ttl: 5 * 60_000, ...opts })
}

/** Несколько произведений по id (избранное, произведения плана) — одним запросом */
export function getWorksByIds(ids: string[], opts?: GetOptions) {
  if (!ids.length) return Promise.resolve<Paginated<WorkSummary>>({ data: [], meta: { total: 0, page: 1, limit: 48, totalPages: 1 } })
  const sorted = [...ids].sort()
  return apiGet<Paginated<WorkSummary>>(`${BASE}/works?ids=${sorted.map(encodeURIComponent).join(',')}&limit=48`, opts)
}

export function getCatalogStats(opts?: GetOptions) {
  return apiGet<CatalogStats>(`${BASE}/stats`, { ttl: 5 * 60_000, ...opts })
}

/** Сбросить кэш каталога (кнопка «Обновить») */
export const invalidateWorks = () => invalidateApiCache(`${BASE}/`)
