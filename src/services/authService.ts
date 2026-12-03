/**
 * Авторизация через Firebase Authentication (email + пароль).
 */
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut as fbSignOut,
  updateProfile,
  type User,
} from 'firebase/auth'
import { isFirebaseConfigured, requireAuth } from '../config/firebase'
import type { UiKey } from '../i18n/ui'
import { ensureProfile } from './profileService'

export type AuthUser = { uid: string; email: string; displayName: string }

export const toAuthUser = (u: User): AuthUser => ({
  uid: u.uid,
  email: u.email ?? '',
  displayName: u.displayName ?? (u.email ?? '').split('@')[0],
})

export async function signUp(name: string, email: string, password: string): Promise<AuthUser> {
  const auth = requireAuth()
  const { user } = await createUserWithEmailAndPassword(auth, email.trim(), password)
  await updateProfile(user, { displayName: name.trim() })
  const authUser = { ...toAuthUser(user), displayName: name.trim() }
  await ensureProfile(authUser)
  return authUser
}

export async function signIn(email: string, password: string): Promise<AuthUser> {
  const { user } = await signInWithEmailAndPassword(requireAuth(), email.trim(), password)
  return toAuthUser(user)
}

export function signOut() {
  return fbSignOut(requireAuth())
}

/** Подписка на изменения сессии. Без Firebase-конфига сразу сообщает «гость». */
export function subscribeAuth(cb: (user: AuthUser | null) => void): () => void {
  if (!isFirebaseConfigured) {
    cb(null)
    return () => {}
  }
  return onAuthStateChanged(requireAuth(), (u) => cb(u ? toAuthUser(u) : null))
}

/** Код ошибки Firebase → ключ перевода */
export function authErrorKey(error: unknown): UiKey {
  const code = (error as { code?: string })?.code ?? ''
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
    case 'auth/invalid-email':
      return 'err.invalidCredentials'
    case 'auth/email-already-in-use':
      return 'err.emailInUse'
    case 'auth/weak-password':
    case 'auth/password-does-not-meet-requirements':
      return 'err.weakPassword'
    case 'auth/network-request-failed':
      return 'err.network'
    case 'auth/too-many-requests':
      return 'err.tooMany'
    case 'app/not-configured':
      return 'err.notConfigured'
    case 'permission-denied':
      return 'err.permission'
    case 'unavailable':
      return 'err.network'
    default:
      return 'err.unknown'
  }
}
