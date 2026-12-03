/**
 * Логика API каталога «Шығармалар». Работает на сервере (Vercel Functions),
 * а в режиме разработки — через middleware в vite.config.ts.
 *
 * GET /api/works      — список: поиск, фильтры, сортировка, пагинация
 * GET /api/works/:id  — одно произведение со всеми полями
 * GET /api/stats      — агрегированная статистика каталога
 */
import { works } from '../_data/works.js'

export const TYPES = ['word', 'poem', 'poema', 'translation', 'song']
export const THEMES = ['nature', 'love', 'knowledge', 'morality', 'society', 'faith', 'art']
export const PERIODS = ['before-1886', '1886-1890', '1891-1895', '1896-1904', 'undated']
export const SORTS = ['default', 'year', 'title', 'minutes', 'difficulty']
export const MAX_LIMIT = 48

export class ApiError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

/** Поля, которые отдаются в списке (без длинных текстов) */
function toSummary(w) {
  const { id, type, number, title, subtitle, year, period, themes, difficulty, minutes, popular, hasMedia, summary } = w
  return { id, type, number, title, subtitle, year, period, themes, difficulty, minutes, popular, hasMedia, summary }
}

const norm = (s) => (s ?? '').toString().toLowerCase().replace(/ё/g, 'е')

/** Текст, по которому ищем: оба языка, название, тема, аннотация, оригинал */
const searchIndex = new Map(
  works.map((w) => [
    w.id,
    norm(
      [w.title.kz, w.title.ru, w.subtitle?.kz, w.subtitle?.ru, w.summary.kz, w.summary.ru, w.text, w.number && `${w.number}`]
        .filter(Boolean)
        .join(' \n '),
    ),
  ]),
)

function list(params, name, allowed) {
  const raw = params.get(name)
  if (!raw) return []
  const values = raw.split(',').map((v) => v.trim()).filter(Boolean)
  const bad = values.filter((v) => !allowed.includes(v))
  if (bad.length) throw new ApiError(400, `Invalid ${name}: ${bad.join(', ')}`)
  return values
}

function int(params, name, fallback, min, max) {
  const raw = params.get(name)
  if (raw === null || raw === '') return fallback
  const n = Number(raw)
  if (!Number.isInteger(n) || n < min || n > max) throw new ApiError(400, `Invalid ${name}: ${raw}`)
  return n
}

/**
 * @param {URLSearchParams} params
 * @returns {{ data: object[], meta: { total: number, page: number, limit: number, totalPages: number } }}
 */
export function queryWorks(params) {
  const q = norm(params.get('q')).trim()
  const types = list(params, 'type', TYPES)
  const themes = list(params, 'theme', THEMES)
  const periods = list(params, 'period', PERIODS)
  const difficulties = list(params, 'difficulty', ['1', '2', '3']).map(Number)
  const maxMinutes = int(params, 'maxMinutes', null, 1, 60)
  const media = params.get('media') === 'true'
  const popular = params.get('popular') === 'true'
  const ids = (params.get('ids') ?? '').split(',').filter(Boolean)
  const sort = params.get('sort') || 'default'
  if (!SORTS.includes(sort)) throw new ApiError(400, `Invalid sort: ${sort}`)
  const order = params.get('order') === 'desc' ? 'desc' : 'asc'
  const lang = params.get('lang') === 'ru' ? 'ru' : 'kz'
  const page = int(params, 'page', 1, 1, 10_000)
  const limit = int(params, 'limit', 12, 1, MAX_LIMIT)

  let result = works.filter((w) => {
    if (ids.length && !ids.includes(w.id)) return false
    if (types.length && !types.includes(w.type)) return false
    if (themes.length && !w.themes.some((t) => themes.includes(t))) return false
    if (periods.length && !periods.includes(w.period)) return false
    if (difficulties.length && !difficulties.includes(w.difficulty)) return false
    if (maxMinutes !== null && w.minutes > maxMinutes) return false
    if (media && !w.hasMedia) return false
    if (popular && !w.popular) return false
    if (q) {
      // все слова запроса должны встретиться в тексте
      const index = searchIndex.get(w.id)
      if (!q.split(/\s+/).every((part) => index.includes(part))) return false
    }
    return true
  })

  if (sort !== 'default') {
    const dir = order === 'desc' ? -1 : 1
    const collator = new Intl.Collator(lang === 'ru' ? 'ru' : 'kk', { numeric: true })
    const cmp = {
      // без даты — всегда в конце
      year: (a, b) => (a.year === null ? 1 : b.year === null ? -1 : (a.year - b.year) * dir),
      title: (a, b) => collator.compare(a.title[lang], b.title[lang]) * dir,
      minutes: (a, b) => (a.minutes - b.minutes) * dir,
      difficulty: (a, b) => (a.difficulty - b.difficulty) * dir,
    }[sort]
    result = [...result].sort((a, b) => cmp(a, b) || a.id.localeCompare(b.id))
  } else if (order === 'desc') {
    result = [...result].reverse()
  }

  const total = result.length
  const totalPages = Math.max(1, Math.ceil(total / limit))
  const start = (page - 1) * limit
  return {
    data: result.slice(start, start + limit).map(toSummary),
    meta: { total, page, limit, totalPages },
  }
}

export function getWorkById(id) {
  const work = works.find((w) => w.id === id)
  if (!work) throw new ApiError(404, `Work "${id}" not found`)
  const index = works.indexOf(work)
  // соседние записи того же типа — для навигации «назад / вперёд»
  const sameType = works.filter((w) => w.type === work.type)
  const pos = sameType.indexOf(work)
  return {
    ...work,
    prevId: sameType[pos - 1]?.id ?? null,
    nextId: sameType[pos + 1]?.id ?? null,
    position: index + 1,
  }
}

export function getStats() {
  const count = (key) =>
    works.reduce((acc, w) => {
      const values = Array.isArray(w[key]) ? w[key] : [w[key]]
      for (const v of values) acc[v] = (acc[v] ?? 0) + 1
      return acc
    }, {})
  const totalMinutes = works.reduce((s, w) => s + w.minutes, 0)
  return {
    total: works.length,
    totalMinutes,
    avgMinutes: Math.round((totalMinutes / works.length) * 10) / 10,
    withMedia: works.filter((w) => w.hasMedia).length,
    dated: works.filter((w) => w.year !== null).length,
    byType: count('type'),
    byTheme: count('themes'),
    byPeriod: count('period'),
    byDifficulty: count('difficulty'),
  }
}

/** Общий обработчик ответа: JSON + кэш-заголовки + ошибки */
export function send(res, fn, { maxAge = 60 } = {}) {
  try {
    const body = fn()
    res.statusCode = 200
    res.setHeader('Content-Type', 'application/json; charset=utf-8')
    res.setHeader('Cache-Control', `public, max-age=${maxAge}, s-maxage=${maxAge * 5}`)
    res.end(JSON.stringify(body))
  } catch (err) {
    const status = err instanceof ApiError ? err.status : 500
    res.statusCode = status
    res.setHeader('Content-Type', 'application/json; charset=utf-8')
    res.setHeader('Cache-Control', 'no-store')
    res.end(JSON.stringify({ error: status === 500 ? 'Internal server error' : err.message }))
  }
}

/** Маршрутизация для dev-сервера (на Vercel маршруты задаются файлами api/*) */
export function handleApiRequest(req, res) {
  const url = new URL(req.url, 'http://localhost')
  const path = url.pathname.replace(/\/+$/, '')
  if (path === '/api/works') return send(res, () => queryWorks(url.searchParams))
  if (path === '/api/stats') return send(res, () => getStats(), { maxAge: 300 })
  const match = path.match(/^\/api\/works\/([\w-]+)$/)
  if (match) return send(res, () => getWorkById(match[1]), { maxAge: 300 })
  return send(res, () => {
    throw new ApiError(404, 'Unknown endpoint')
  })
}
