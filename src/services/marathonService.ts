/**
 * Бизнес-операция «Марафон чтения»: связывает произведение (API) и план (Firestore).
 *
 * completeReading() одной атомарной пакетной записью (writeBatch):
 *   1. отмечает произведение прочитанным в плане (completedIds);
 *   2. если прочитано всё — переводит план в статус completed;
 *   3. сохраняет рефлексию пользователя (users/{uid}/reflections/{workId});
 *   4. начисляет XP и увеличивает счётчик прочитанного в профиле.
 */
import { arrayUnion, doc, increment, writeBatch } from 'firebase/firestore'
import { requireDb } from '../config/firebase'
import type { Plan, Reflection, ReadingResult, UserProfile, WorkSummary } from '../types/models'
import { levelFor, PLAN_BONUS, pointsFor } from './levels'
import { reflectionRef } from './reflectionsService'
import { validateReflection } from './validation'

export type CompleteReadingArgs = {
  uid: string
  plan: Plan
  work: Pick<WorkSummary, 'id' | 'title' | 'type' | 'themes' | 'difficulty'>
  text: string
  profile: UserProfile | null
  /** Уже существующая мысль об этом произведении (прочитано ранее в другом плане) */
  existingReflection?: Reflection
}

export class MarathonError extends Error {}

export async function completeReading({ uid, plan, work, text, profile, existingReflection }: CompleteReadingArgs): Promise<ReadingResult> {
  const invalid = validateReflection(text)
  if (invalid) throw new MarathonError(invalid)
  if (!plan.workIds.includes(work.id)) throw new MarathonError('work-not-in-plan')
  if (plan.completedIds.includes(work.id)) throw new MarathonError('already-completed')

  const db = requireDb()
  const firstTime = !existingReflection
  const completedAfter = new Set([...plan.completedIds, work.id])
  const planCompleted = plan.workIds.every((id) => completedAfter.has(id))

  // XP за повторное прочтение не начисляется — защита от «накрутки»
  const points = (firstTime ? pointsFor(work.difficulty, text) : 0) + (planCompleted ? PLAN_BONUS : 0)
  const oldXp = profile?.xp ?? 0
  const newXp = oldXp + points
  const now = Date.now()

  const batch = writeBatch(db)
  batch.update(doc(db, 'users', uid, 'plans', plan.id), {
    completedIds: arrayUnion(work.id),
    status: planCompleted ? 'completed' : 'active',
    completedAt: planCompleted ? now : null,
    updatedAt: now,
  })
  const reflection: Reflection = {
    workId: work.id,
    workTitle: work.title,
    workType: work.type,
    themes: work.themes,
    text: text.trim(),
    planId: plan.id,
    createdAt: existingReflection?.createdAt ?? now,
    updatedAt: now,
  }
  batch.set(reflectionRef(uid, work.id), reflection)
  batch.set(
    doc(db, 'users', uid),
    { xp: increment(points), readCount: increment(firstTime ? 1 : 0) },
    { merge: true },
  )
  await batch.commit()

  return {
    points,
    newXp,
    levelUp: levelFor(newXp).index > levelFor(oldXp).index,
    planCompleted,
  }
}
