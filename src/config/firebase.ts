/**
 * Инициализация Firebase. Ключи берутся из переменных окружения VITE_FIREBASE_*
 * (.env локально, Environment Variables на Vercel).
 * Firebase web-config не секретный: данные защищают правила firestore.rules.
 */
import { getApps, initializeApp, type FirebaseApp } from 'firebase/app'
import { getAuth, type Auth } from 'firebase/auth'
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager, type Firestore } from 'firebase/firestore'

const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

export const isFirebaseConfigured = Boolean(config.apiKey && config.projectId && config.authDomain)

let app: FirebaseApp | null = null
let auth: Auth | null = null
let db: Firestore | null = null

if (isFirebaseConfigured) {
  app = getApps()[0] ?? initializeApp(config)
  // Сессия по умолчанию хранится в IndexedDB → пользователь остаётся залогиненным после перезагрузки
  auth = getAuth(app)
  // Офлайн-кэш Firestore: планы и мысли доступны без сети, записи синхронизируются при подключении
  db = initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) })
}

export class FirebaseNotConfiguredError extends Error {
  readonly code = 'app/not-configured'
  constructor() {
    super('Firebase is not configured')
  }
}

export function requireAuth(): Auth {
  if (!auth) throw new FirebaseNotConfiguredError()
  return auth
}

export function requireDb(): Firestore {
  if (!db) throw new FirebaseNotConfiguredError()
  return db
}
