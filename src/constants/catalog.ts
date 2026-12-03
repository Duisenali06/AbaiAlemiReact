import type { Difficulty, Period, ThemeId, WorkType } from '../types/models'

/** Справочники для фильтров и подписей (ключи переводов — type.*, theme.*, period.*, difficulty.*) */
export const WORK_TYPES: WorkType[] = ['word', 'poem', 'poema', 'translation', 'song']
export const THEMES: ThemeId[] = ['nature', 'love', 'knowledge', 'morality', 'society', 'faith', 'art']
export const PERIODS: Period[] = ['before-1886', '1886-1890', '1891-1895', '1896-1904', 'undated']
export const DIFFICULTIES: Difficulty[] = [1, 2, 3]
export const MINUTE_LIMITS = [2, 5, 10] as const
