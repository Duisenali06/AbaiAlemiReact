import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import * as favService from '../services/favoritesService'
import { useAuth } from './AuthContext'
import { useLang } from '../i18n/LangContext'
import { useToast } from './ToastContext'

type FavoritesContextValue = {
  /** id произведений, от новых к старым */
  ids: string[]
  loading: boolean
  isFav: (workId: string) => boolean
  toggle: (workId: string) => Promise<void>
  /** true — избранное хранится в аккаунте, false — на устройстве */
  synced: boolean
}

const FavoritesContext = createContext<FavoritesContextValue | null>(null)

/**
 * Общее персональное состояние «Избранное».
 * Гость — localStorage; пользователь — Firestore. При входе гостевое избранное переносится в аккаунт.
 */
export function FavoritesProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const { t } = useLang()
  const toast = useToast()
  const [guestIds, setGuestIds] = useState<string[]>(favService.getGuestFavorites)
  const [userIds, setUserIds] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const merging = useRef(false)

  // Сохраняем гостевое избранное на устройстве
  useEffect(() => favService.setGuestFavorites(guestIds), [guestIds])

  // Подписка на избранное пользователя + перенос гостевых записей
  useEffect(() => {
    if (!user) {
      setUserIds([])
      return
    }
    setLoading(true)
    const guest = favService.getGuestFavorites()
    if (guest.length && !merging.current) {
      merging.current = true
      favService
        .mergeGuestFavorites(user.uid, guest)
        .then((n) => {
          favService.clearGuestFavorites()
          setGuestIds([])
          toast.info(t('auth.merged', { n }))
        })
        .catch(() => {})
        .finally(() => (merging.current = false))
    }
    return favService.subscribeFavorites(
      user.uid,
      (favs) => {
        setUserIds(favs.map((f) => f.workId))
        setLoading(false)
      },
      () => setLoading(false),
    )
  }, [user, t, toast])

  const ids = user ? userIds : guestIds
  const idSet = useMemo(() => new Set(ids), [ids])
  const isFav = useCallback((workId: string) => idSet.has(workId), [idSet])

  const toggle = useCallback(
    async (workId: string) => {
      const adding = !idSet.has(workId)
      try {
        if (!user) {
          setGuestIds((prev) => (adding ? [workId, ...prev] : prev.filter((id) => id !== workId)))
        } else if (adding) {
          await favService.addFavorite(user.uid, workId)
        } else {
          await favService.removeFavorite(user.uid, workId)
        }
        toast.success(t(adding ? 'fav.added' : 'fav.removed'))
      } catch {
        toast.error(t('err.unknown'))
      }
    },
    [idSet, user, toast, t],
  )

  const value = useMemo(() => ({ ids, loading, isFav, toggle, synced: !!user }), [ids, loading, isFav, toggle, user])
  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useFavorites() {
  const ctx = useContext(FavoritesContext)
  if (!ctx) throw new Error('useFavorites must be used inside <FavoritesProvider>')
  return ctx
}
