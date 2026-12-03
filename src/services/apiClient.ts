/**
 * HTTP-клиент для нашего API.
 * - кэш в памяти с TTL (повторный запрос того же URL не идёт в сеть);
 * - объединение одинаковых одновременных запросов (in-flight dedupe);
 * - отмена через AbortSignal: «устаревший» ответ не попадёт в компонент;
 * - таймаут и понятные ошибки (offline / 404 / 400 / 500).
 */

export class ApiError extends Error {
  readonly status: number
  readonly offline: boolean
  constructor(message: string, status: number, offline = false) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.offline = offline
  }
}

type CacheEntry = { expires: number; data: unknown }

const cache = new Map<string, CacheEntry>()
const inflight = new Map<string, Promise<unknown>>()

const DEFAULT_TTL = 60_000
const TIMEOUT = 12_000

async function fetchJson<T>(url: string): Promise<T> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), TIMEOUT)
  let res: Response
  try {
    res = await fetch(url, { signal: controller.signal, headers: { Accept: 'application/json' } })
  } catch {
    // fetch падает с TypeError, если сети нет и Service Worker не нашёл ответа в кэше
    const offline = typeof navigator !== 'undefined' && !navigator.onLine
    throw new ApiError(offline ? 'offline' : 'network', 0, offline)
  } finally {
    clearTimeout(timer)
  }
  const body = (await res.json().catch(() => null)) as { error?: string } | null
  if (!res.ok) throw new ApiError(body?.error ?? res.statusText, res.status)
  return body as T
}

/** Оборачивает общий промис так, чтобы конкретный вызывающий мог от него «отписаться» */
function withAbort<T>(promise: Promise<T>, signal?: AbortSignal): Promise<T> {
  if (!signal) return promise
  if (signal.aborted) return Promise.reject(new DOMException('Aborted', 'AbortError'))
  return new Promise<T>((resolve, reject) => {
    const onAbort = () => reject(new DOMException('Aborted', 'AbortError'))
    signal.addEventListener('abort', onAbort, { once: true })
    promise.then(
      (v) => {
        signal.removeEventListener('abort', onAbort)
        resolve(v)
      },
      (e) => {
        signal.removeEventListener('abort', onAbort)
        reject(e)
      },
    )
  })
}

export type GetOptions = { signal?: AbortSignal; ttl?: number; force?: boolean }

export function apiGet<T>(url: string, { signal, ttl = DEFAULT_TTL, force = false }: GetOptions = {}): Promise<T> {
  if (!force) {
    const hit = cache.get(url)
    if (hit && hit.expires > Date.now()) return Promise.resolve(hit.data as T)
  }
  let request = inflight.get(url) as Promise<T> | undefined
  if (!request) {
    request = fetchJson<T>(url)
      .then((data) => {
        cache.set(url, { data, expires: Date.now() + ttl })
        return data
      })
      .finally(() => inflight.delete(url))
    inflight.set(url, request)
  }
  return withAbort(request, signal)
}

/** Инвалидация кэша: всего или по префиксу URL */
export function invalidateApiCache(prefix = '') {
  for (const key of cache.keys()) if (key.startsWith(prefix)) cache.delete(key)
}

export const isAbortError = (e: unknown) => e instanceof DOMException && e.name === 'AbortError'
