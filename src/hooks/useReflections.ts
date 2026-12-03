import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import * as reflService from '../services/reflectionsService'
import type { Reflection } from '../types/models'

/** Все мысли пользователя (Firestore, в реальном времени) + удаление/редактирование */
export function useReflections() {
  const { user } = useAuth()
  const [items, setItems] = useState<Reflection[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<unknown>(null)

  useEffect(() => {
    if (!user) {
      setItems([])
      setLoading(false)
      return
    }
    setLoading(true)
    return reflService.subscribeReflections(
      user.uid,
      (list) => {
        setItems(list)
        setLoading(false)
      },
      (e) => {
        setError(e)
        setLoading(false)
      },
    )
  }, [user])

  const update = useCallback(
    (item: Reflection, text: string) => {
      if (!user) return Promise.reject(new Error('Not authenticated'))
      return reflService.saveReflection(user.uid, { ...item, text }, item)
    },
    [user],
  )

  const remove = useCallback(
    (workId: string) => {
      if (!user) return Promise.reject(new Error('Not authenticated'))
      return reflService.deleteReflection(user.uid, workId)
    },
    [user],
  )

  return { items, loading, error, update, remove }
}

/**
 * Мысль об одном произведении на странице деталей.
 * Гость — черновик на устройстве; пользователь — документ в Firestore.
 */
export function useWorkReflection(work: { id: string; title: Reflection['workTitle']; type: Reflection['workType']; themes: Reflection['themes'] } | undefined) {
  const { user } = useAuth()
  const { items, loading } = useReflections()
  const existing = work ? items.find((r) => r.workId === work.id) : undefined
  const [guestText, setGuestText] = useState('')

  const workId = work?.id
  useEffect(() => {
    if (workId && !user) setGuestText(reflService.getGuestReflection(workId))
  }, [workId, user])

  const save = useCallback(
    async (text: string) => {
      if (!work) return
      if (!user) {
        reflService.setGuestReflection(work.id, text)
        setGuestText(text)
        return
      }
      await reflService.saveReflection(user.uid, { workId: work.id, workTitle: work.title, workType: work.type, themes: work.themes, text }, existing)
    },
    [work, user, existing],
  )

  return { text: user ? (existing?.text ?? '') : guestText, existing, loading: !!user && loading, save, synced: !!user }
}
