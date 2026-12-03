/**
 * Правила начисления опыта и уровни читателя.
 * Уровни совпадают с уровнями теста: Оқырман → Зерттеуші → Абай білгірі.
 */
import type { Difficulty } from '../types/models'

export const LEVELS = [
  { index: 1, key: 'quiz.level1', min: 0 },
  { index: 2, key: 'quiz.level2', min: 150 },
  { index: 3, key: 'quiz.level3', min: 400 },
] as const

export type Level = (typeof LEVELS)[number]

/** Бонус за полностью выполненный план */
export const PLAN_BONUS = 50
export const LONG_REFLECTION = 150

/** 10 / 20 / 30 XP по сложности + 5 XP за развёрнутую мысль */
export function pointsFor(difficulty: Difficulty, text: string) {
  return difficulty * 10 + (text.trim().length >= LONG_REFLECTION ? 5 : 0)
}

export function levelFor(xp: number) {
  const level = [...LEVELS].reverse().find((l) => xp >= l.min) ?? LEVELS[0]
  const next = LEVELS.find((l) => l.min > xp) ?? null
  const progress = next ? Math.round(((xp - level.min) / (next.min - level.min)) * 100) : 100
  return { ...level, next, toNext: next ? next.min - xp : 0, progress }
}
