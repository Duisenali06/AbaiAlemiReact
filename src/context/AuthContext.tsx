import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { isFirebaseConfigured } from '../config/firebase'
import * as authService from '../services/authService'
import type { AuthUser } from '../services/authService'
import { ensureProfile, subscribeProfile } from '../services/profileService'
import type { UserProfile } from '../types/models'

type AuthContextValue = {
  /** null — гость */
  user: AuthUser | null
  /** Документ профиля из Firestore (XP, счётчики) */
  profile: UserProfile | null
  /** true, пока Firebase восстанавливает сессию после перезагрузки */
  initializing: boolean
  configured: boolean
  signUp: (name: string, email: string, password: string) => Promise<AuthUser>
  signIn: (email: string, password: string) => Promise<AuthUser>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

/** Глобальное реактивное состояние авторизации */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [initializing, setInitializing] = useState(true)

  // Подписка на сессию Firebase: срабатывает при входе, выходе и восстановлении сессии
  useEffect(
    () =>
      authService.subscribeAuth((u) => {
        setUser(u)
        setInitializing(false)
      }),
    [],
  )

  // Подписка на профиль текущего пользователя
  useEffect(() => {
    if (!user) {
      setProfile(null)
      return
    }
    ensureProfile(user).catch(() => {})
    return subscribeProfile(user.uid, setProfile, () => setProfile(null))
  }, [user])

  const signUp = useCallback(async (name: string, email: string, password: string) => {
    const u = await authService.signUp(name, email, password)
    setUser(u) // displayName появляется сразу, не дожидаясь следующего события
    return u
  }, [])

  const signIn = useCallback((email: string, password: string) => authService.signIn(email, password), [])
  const signOut = useCallback(() => authService.signOut(), [])

  const value = useMemo(
    () => ({ user, profile, initializing, configured: isFirebaseConfigured, signUp, signIn, signOut }),
    [user, profile, initializing, signUp, signIn, signOut],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}
