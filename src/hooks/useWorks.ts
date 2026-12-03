import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useLang } from '../i18n/LangContext'
import { DEFAULT_QUERY, PAGE_SIZES, getWork, getWorks, toSearchString, worksListUrl } from '../services/worksService'
import type { Difficulty, Period, SortField, SortOrder, ThemeId, WorksQuery, WorkType } from '../types/models'
import { useFetch } from './useFetch'

const TYPES: WorkType[] = ['word', 'poem', 'poema', 'translation', 'song']
const THEMES: ThemeId[] = ['nature', 'love', 'knowledge', 'morality', 'society', 'faith', 'art']
const PERIODS: Period[] = ['before-1886', '1886-1890', '1891-1895', '1896-1904', 'undated']
const SORTS: SortField[] = ['default', 'year', 'title', 'minutes', 'difficulty']

/** Читает список из URL и отбрасывает неизвестные значения (защита от «битых» ссылок) */
function readList<T extends string | number>(params: URLSearchParams, name: string, allowed: readonly T[]): T[] {
  const raw = params.get(name)
  if (!raw) return []
  return raw
    .split(',')
    .map((v) => (typeof allowed[0] === 'number' ? Number(v) : v) as T)
    .filter((v) => allowed.includes(v))
}

const readInt = (params: URLSearchParams, name: string, fallback: number) => {
  const n = Number(params.get(name))
  return Number.isInteger(n) && n > 0 ? n : fallback
}

export function parseWorksQuery(params: URLSearchParams): WorksQuery {
  const sort = params.get('sort') as SortField
  const limit = readInt(params, 'limit', DEFAULT_QUERY.limit)
  const maxMinutes = readInt(params, 'maxMinutes', 0)
  return {
    q: params.get('q') ?? '',
    type: readList(params, 'type', TYPES),
    theme: readList(params, 'theme', THEMES),
    period: readList(params, 'period', PERIODS),
    difficulty: readList<Difficulty>(params, 'difficulty', [1, 2, 3]),
    maxMinutes: maxMinutes || null,
    media: params.get('media') === 'true',
    popular: params.get('popular') === 'true',
    sort: SORTS.includes(sort) ? sort : 'default',
    order: (params.get('order') === 'desc' ? 'desc' : 'asc') as SortOrder,
    page: readInt(params, 'page', 1),
    limit: (PAGE_SIZES as readonly number[]).includes(limit) ? limit : DEFAULT_QUERY.limit,
  }
}

/**
 * Состояние поиска/фильтров/сортировки/пагинации живёт в URL (useSearchParams):
 * оно переживает перезагрузку, работает с кнопками «назад/вперёд» и ссылками.
 */
export function useWorksQuery() {
  const [params, setParams] = useSearchParams()
  const query = useMemo(() => parseWorksQuery(params), [params])

  const update = useCallback(
    (patch: Partial<WorksQuery>, { replace = false } = {}) => {
      setParams(
        (prev) => {
          const current = parseWorksQuery(prev)
          // любое изменение фильтров возвращает на первую страницу
          const next = { ...current, ...patch, page: patch.page ?? 1 }
          return new URLSearchParams(toSearchString(next))
        },
        { replace },
      )
    },
    [setParams],
  )

  const reset = useCallback(() => setParams(new URLSearchParams()), [setParams])

  const activeFilters =
    query.type.length + query.theme.length + query.period.length + query.difficulty.length +
    (query.maxMinutes ? 1 : 0) + (query.media ? 1 : 0) + (query.popular ? 1 : 0)

  return { query, update, reset, activeFilters }
}

/** Список произведений с сервера. Ключ запроса = URL, поэтому одинаковые параметры не запрашиваются повторно */
export function useWorks(query: WorksQuery) {
  const { lang } = useLang()
  const url = worksListUrl(query, lang)
  return { url, ...useFetch(url, (signal, force) => getWorks(url, { signal, force })) }
}

/** Одно произведение по id */
export function useWork(id: string | undefined) {
  return useFetch(id ? `work:${id}` : null, (signal, force) => getWork(id!, { signal, force }))
}
