/**
 * Схема данных каталога «Шығармалар».
 * Это исходный контент («сид» базы данных). Скрипт `npm run generate:data`
 * собирает его в api/_data/works.js, который читают серверные функции /api/*.
 */

/** Локализованная строка: казахский и русский */
export type L = { kz: string; ru: string }

export type ThemeId = 'nature' | 'love' | 'knowledge' | 'morality' | 'society' | 'faith' | 'art'

export type WorkType = 'word' | 'poem' | 'poema' | 'translation' | 'song'

/** Период творчества — вычисляется из года */
export type Period = 'before-1886' | '1886-1890' | '1891-1895' | '1896-1904' | 'undated'

export type Difficulty = 1 | 2 | 3

export type GlossaryItem = { word: string; meaning: L }

/** Запись каталога, как её хранит и отдаёт API */
export type Work = {
  id: string
  type: WorkType
  /** Номер слова назидания (только для type = 'word') */
  number?: number
  title: L
  /** Подзаголовок: тема слова, исходное название перевода и т. п. */
  subtitle?: L
  year: number | null
  period: Period
  themes: ThemeId[]
  difficulty: Difficulty
  /** Время чтения в минутах */
  minutes: number
  /** Входит в «самое читаемое» по выбору редакции */
  popular: boolean
  /** Есть видео/аудио */
  hasMedia: boolean
  youtube?: string
  performer?: string
  summary: L
  /** Только в деталях: */
  text?: string
  simple?: L
  modern?: L
  idea?: L
  question?: L
  history?: L
  glossary?: GlossaryItem[]
  translatedFrom?: { author: L; title: string }
  /** Год указан не точно / контент — краткая аннотация без оригинального текста */
  note?: L
}
