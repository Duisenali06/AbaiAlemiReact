/**
 * Единственное место, где приложение обращается к localStorage.
 * Компоненты используют его только через хуки/сервисы.
 * Безопасно работает, если хранилище недоступно (приватный режим и т. п.).
 */
const PREFIX = 'abai:'

export const storage = {
  get<T>(key: string, fallback: T): T {
    try {
      const raw = localStorage.getItem(PREFIX + key)
      return raw === null ? fallback : (JSON.parse(raw) as T)
    } catch {
      return fallback
    }
  },
  set<T>(key: string, value: T) {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(value))
    } catch {
      /* хранилище недоступно — молча игнорируем */
    }
  },
  remove(key: string) {
    try {
      localStorage.removeItem(PREFIX + key)
    } catch {
      /* ignore */
    }
  },
}

/** Ключи гостевых данных */
export const StorageKeys = {
  lang: 'lang',
  guestFavorites: 'guest-favorites',
  guestReflections: 'guest-reflections',
  guestQuizBest: 'guest-quiz-best',
} as const
