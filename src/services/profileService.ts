/**
 * Профиль пользователя: users/{uid}
 */
import { updateProfile } from 'firebase/auth'
import { doc, getDoc, onSnapshot, setDoc, updateDoc } from 'firebase/firestore'
import { requireAuth, requireDb } from '../config/firebase'
import type { UserProfile } from '../types/models'
import type { AuthUser } from './authService'

const profileRef = (uid: string) => doc(requireDb(), 'users', uid)

/** Создаёт документ профиля при первом входе (не перезаписывает существующий) */
export async function ensureProfile(user: AuthUser): Promise<void> {
  const ref = profileRef(user.uid)
  const snap = await getDoc(ref).catch(() => null)
  if (snap?.exists()) return
  const profile: Omit<UserProfile, 'uid'> = {
    displayName: user.displayName,
    email: user.email,
    createdAt: Date.now(),
    xp: 0,
    readCount: 0,
    quizBest: 0,
  }
  await setDoc(ref, profile, { merge: true })
}

export function subscribeProfile(uid: string, cb: (p: UserProfile | null) => void, onError: (e: unknown) => void) {
  return onSnapshot(
    profileRef(uid),
    (snap) => cb(snap.exists() ? ({ uid, ...(snap.data() as Omit<UserProfile, 'uid'>) }) : null),
    onError,
  )
}

export async function updateDisplayName(uid: string, name: string) {
  const user = requireAuth().currentUser
  if (user) await updateProfile(user, { displayName: name })
  await updateDoc(profileRef(uid), { displayName: name })
}

export function saveQuizBest(uid: string, score: number) {
  return updateDoc(profileRef(uid), { quizBest: score })
}
