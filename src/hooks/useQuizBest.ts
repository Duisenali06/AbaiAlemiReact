import { useCallback, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { saveQuizBest } from '../services/profileService'
import { storage, StorageKeys } from '../services/storage'

/** Лучший результат теста: у гостя — на устройстве, у пользователя — в профиле Firestore */
export function useQuizBest() {
  const { user, profile } = useAuth()
  const [guestBest, setGuestBest] = useState(() => storage.get<number>(StorageKeys.guestQuizBest, 0))
  const best = user ? (profile?.quizBest ?? 0) : guestBest

  const submit = useCallback(
    (score: number) => {
      if (score <= best) return
      if (user) {
        saveQuizBest(user.uid, score).catch(() => {})
      } else {
        storage.set(StorageKeys.guestQuizBest, score)
        setGuestBest(score)
      }
    },
    [best, user],
  )

  return { best, submit }
}
