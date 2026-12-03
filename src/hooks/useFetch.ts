import { useCallback, useEffect, useRef, useState } from 'react'
import { isAbortError } from '../services/apiClient'

export type FetchState<T> = {
  data: T | undefined
  error: Error | null
  /** Первая загрузка (данных ещё нет) */
  loading: boolean
  /** Идёт загрузка новых данных, старые ещё показываются */
  refreshing: boolean
  /** Принудительно перезапросить (в обход кэша) */
  refetch: () => void
}

/**
 * Универсальный хук загрузки данных.
 * - `key` — строка запроса (обычно URL). Пока key не изменился, повторного запроса нет.
 * - При смене key предыдущий запрос отменяется (AbortController), а номер запроса
 *   защищает от ответов, пришедших не по порядку (out-of-order).
 * - key = null — ничего не загружать.
 */
export function useFetch<T>(
  key: string | null,
  fetcher: (signal: AbortSignal, force: boolean) => Promise<T>,
): FetchState<T> {
  const [data, setData] = useState<T | undefined>(undefined)
  const [error, setError] = useState<Error | null>(null)
  const [pending, setPending] = useState(key !== null)
  const [reloadToken, setReloadToken] = useState(0)

  // актуальный fetcher без перезапуска эффекта при каждом рендере
  const fetcherRef = useRef(fetcher)
  useEffect(() => {
    fetcherRef.current = fetcher
  })
  const requestId = useRef(0)

  useEffect(() => {
    if (key === null) {
      setPending(false)
      return
    }
    const id = ++requestId.current
    const controller = new AbortController()
    setPending(true)
    setError(null)
    fetcherRef
      .current(controller.signal, reloadToken > 0)
      .then((result) => {
        if (id === requestId.current) setData(result) // применяем только самый свежий ответ
      })
      .catch((e: unknown) => {
        if (isAbortError(e) || id !== requestId.current) return
        setError(e instanceof Error ? e : new Error(String(e)))
      })
      .finally(() => {
        if (id === requestId.current) setPending(false)
      })
    return () => controller.abort()
  }, [key, reloadToken])

  const refetch = useCallback(() => setReloadToken((n) => n + 1), [])

  return {
    data,
    error,
    loading: pending && data === undefined,
    refreshing: pending && data !== undefined,
    refetch,
  }
}
