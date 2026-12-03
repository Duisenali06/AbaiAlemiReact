/**
 * Вторая сущность — «План чтения» (полный CRUD).
 * Firestore: users/{uid}/plans/{planId}
 */
import {
  addDoc,
  arrayRemove,
  arrayUnion,
  collection,
  deleteDoc,
  deleteField,
  doc,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
} from 'firebase/firestore'
import { requireDb } from '../config/firebase'
import type { Plan, PlanInput, WorkSummary } from '../types/models'

const plansCol = (uid: string) => collection(requireDb(), 'users', uid, 'plans')
const planRef = (uid: string, id: string) => doc(requireDb(), 'users', uid, 'plans', id)

const fromDoc = (id: string, data: Omit<Plan, 'id'>): Plan => ({
  id,
  ...data,
  workIds: data.workIds ?? [],
  completedIds: data.completedIds ?? [],
  minutesById: data.minutesById ?? {},
  titles: data.titles ?? {},
})

/** READ: список планов в реальном времени */
export function subscribePlans(uid: string, cb: (plans: Plan[]) => void, onError: (e: unknown) => void) {
  return onSnapshot(
    query(plansCol(uid), orderBy('createdAt', 'desc')),
    (snap) => cb(snap.docs.map((d) => fromDoc(d.id, d.data() as Omit<Plan, 'id'>))),
    onError,
  )
}

/** READ: один план (null — не найден) */
export function subscribePlan(uid: string, id: string, cb: (plan: Plan | null) => void, onError: (e: unknown) => void) {
  return onSnapshot(
    planRef(uid, id),
    (snap) => cb(snap.exists() ? fromDoc(snap.id, snap.data() as Omit<Plan, 'id'>) : null),
    onError,
  )
}

const clean = (input: PlanInput): PlanInput => ({
  title: input.title.trim(),
  goal: input.goal.trim(),
  deadline: input.deadline,
  dailyMinutes: input.dailyMinutes,
})

/** CREATE */
export async function createPlan(uid: string, input: PlanInput): Promise<string> {
  const now = Date.now()
  const plan: Omit<Plan, 'id'> = {
    ...clean(input),
    workIds: [],
    completedIds: [],
    minutesById: {},
    titles: {},
    status: 'active',
    createdAt: now,
    updatedAt: now,
    completedAt: null,
  }
  const ref = await addDoc(plansCol(uid), plan)
  return ref.id
}

/** UPDATE */
export function updatePlan(uid: string, id: string, input: PlanInput) {
  return updateDoc(planRef(uid, id), { ...clean(input), updatedAt: Date.now() })
}

/** DELETE */
export function deletePlan(uid: string, id: string) {
  return deleteDoc(planRef(uid, id))
}

/** Добавить произведение в план (храним название и время — для офлайна и прогноза) */
export function addWorkToPlan(uid: string, plan: Plan, work: Pick<WorkSummary, 'id' | 'title' | 'minutes'>) {
  return updateDoc(planRef(uid, plan.id), {
    workIds: arrayUnion(work.id),
    [`minutesById.${work.id}`]: work.minutes,
    [`titles.${work.id}`]: work.title,
    // новая непрочитанная работа снова делает план активным
    status: 'active',
    completedAt: null,
    updatedAt: Date.now(),
  })
}

export function removeWorkFromPlan(uid: string, plan: Plan, workId: string) {
  const remaining = plan.workIds.filter((id) => id !== workId)
  const allDone = remaining.length > 0 && remaining.every((id) => plan.completedIds.includes(id))
  return updateDoc(planRef(uid, plan.id), {
    workIds: arrayRemove(workId),
    completedIds: arrayRemove(workId),
    [`minutesById.${workId}`]: deleteField(),
    [`titles.${workId}`]: deleteField(),
    status: allDone ? 'completed' : 'active',
    completedAt: allDone ? (plan.completedAt ?? Date.now()) : null,
    updatedAt: Date.now(),
  })
}

/* ---------- Вычисления по плану (чистые функции) ---------- */

export function planProgress(plan: Plan) {
  const total = plan.workIds.length
  const done = plan.completedIds.filter((id) => plan.workIds.includes(id)).length
  const percent = total ? Math.round((done / total) * 100) : 0
  const remainingMinutes = plan.workIds
    .filter((id) => !plan.completedIds.includes(id))
    .reduce((sum, id) => sum + (plan.minutesById[id] ?? 0), 0)
  const totalMinutes = plan.workIds.reduce((sum, id) => sum + (plan.minutesById[id] ?? 0), 0)
  const daysNeeded = remainingMinutes ? Math.ceil(remainingMinutes / plan.dailyMinutes) : 0
  const msLeft = new Date(`${plan.deadline}T23:59:59`).getTime() - Date.now()
  const daysLeft = Math.ceil(msLeft / 86_400_000)
  return { total, done, percent, remainingMinutes, totalMinutes, daysNeeded, daysLeft, overdue: plan.status === 'active' && daysLeft < 0 }
}
