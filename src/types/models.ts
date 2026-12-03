/**
 * Модели данных приложения.
 * Work — данные из API (/api/works), остальное — пользовательские данные в Firestore.
 */
import type { Difficulty, Period, ThemeId, Work as WorkRecord, WorkType } from '../../content/types'
import type { L } from '../i18n/LangContext'

export type { Difficulty, Period, ThemeId, WorkType }

/* ---------- Основная сущность: произведение (API) ---------- */

/** Полная запись — GET /api/works/:id */
export type Work = WorkRecord & {
  prevId: string | null
  nextId: string | null
  position: number
}

/** Краткая запись для списка — GET /api/works */
export type WorkSummary = Pick<
  WorkRecord,
  'id' | 'type' | 'number' | 'title' | 'subtitle' | 'year' | 'period' | 'themes' | 'difficulty' | 'minutes' | 'popular' | 'hasMedia' | 'summary'
>

export type SortField = 'default' | 'year' | 'title' | 'minutes' | 'difficulty'
export type SortOrder = 'asc' | 'desc'

/** Параметры списка — синхронизируются с URL (useSearchParams) */
export type WorksQuery = {
  q: string
  type: WorkType[]
  theme: ThemeId[]
  period: Period[]
  difficulty: Difficulty[]
  maxMinutes: number | null
  media: boolean
  popular: boolean
  sort: SortField
  order: SortOrder
  page: number
  limit: number
}

export type Paginated<T> = {
  data: T[]
  meta: { total: number; page: number; limit: number; totalPages: number }
}

export type CatalogStats = {
  total: number
  totalMinutes: number
  avgMinutes: number
  withMedia: number
  dated: number
  byType: Partial<Record<WorkType, number>>
  byTheme: Partial<Record<ThemeId, number>>
  byPeriod: Partial<Record<Period, number>>
  byDifficulty: Partial<Record<`${Difficulty}`, number>>
}

/* ---------- Пользователь (Firestore: users/{uid}) ---------- */

export type UserProfile = {
  uid: string
  displayName: string
  email: string
  createdAt: number
  xp: number
  readCount: number
  quizBest: number
}

/* ---------- Вторая сущность: план чтения (users/{uid}/plans/{id}) ---------- */

export type PlanStatus = 'active' | 'completed'

export type Plan = {
  id: string
  title: string
  goal: string
  /** YYYY-MM-DD */
  deadline: string
  dailyMinutes: number
  workIds: string[]
  completedIds: string[]
  /** Минуты чтения каждой добавленной работы — для прогноза без лишних запросов */
  minutesById: Record<string, number>
  /** Названия добавленных работ — чтобы показать план офлайн без API */
  titles: Record<string, L>
  status: PlanStatus
  createdAt: number
  updatedAt: number
  completedAt: number | null
}

export type PlanInput = Pick<Plan, 'title' | 'goal' | 'deadline' | 'dailyMinutes'>

/* ---------- Рефлексия (users/{uid}/reflections/{workId}) ---------- */

export type Reflection = {
  workId: string
  workTitle: L
  workType: WorkType
  text: string
  planId: string | null
  themes: ThemeId[]
  createdAt: number
  updatedAt: number
}

/* ---------- Избранное (users/{uid}/favorites/{workId}) ---------- */

export type Favorite = { workId: string; addedAt: number }

/** Результат бизнес-операции «прочитать произведение» */
export type ReadingResult = {
  points: number
  newXp: number
  levelUp: boolean
  planCompleted: boolean
}
