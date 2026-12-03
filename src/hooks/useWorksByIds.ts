import { useMemo } from 'react'
import { getWorksByIds } from '../services/worksService'
import { useFetch } from './useFetch'

/** Загружает краткие карточки по списку id (избранное, прочитанное) одним запросом */
export function useWorksByIds(ids: string[]) {
  const key = useMemo(() => [...ids].sort().join(','), [ids])
  const state = useFetch(key ? `ids:${key}` : null, (signal, force) => getWorksByIds(key.split(','), { signal, force }))
  // сохраняем порядок исходного списка (например, «новые в избранном — первыми»)
  const works = useMemo(() => {
    if (!key) return []
    const byId = new Map((state.data?.data ?? []).map((w) => [w.id, w]))
    return ids.map((id) => byId.get(id)).filter((w) => w !== undefined)
  }, [ids, key, state.data])
  return { ...state, works, loading: key ? state.loading : false }
}
