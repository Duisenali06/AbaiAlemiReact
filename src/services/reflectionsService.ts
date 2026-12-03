/**
 * Рефлексии («Моя мысль» о произведении).
 * Пользователь → Firestore users/{uid}/reflections/{workId} (одна мысль на произведение).
 * Гость → localStorage.
 */
import { collection, deleteDoc, doc, onSnapshot, orderBy, query, setDoc } from 'firebase/firestore'
import { requireDb } from '../config/firebase'
import type { Reflection } from '../types/models'
import { storage, StorageKeys } from './storage'

const reflCol = (uid: string) => collection(requireDb(), 'users', uid, 'reflections')
export const reflectionRef = (uid: string, workId: string) => doc(requireDb(), 'users', uid, 'reflections', workId)

export function subscribeReflections(uid: string, cb: (items: Reflection[]) => void, onError: (e: unknown) => void) {
  return onSnapshot(
    query(reflCol(uid), orderBy('updatedAt', 'desc')),
    (snap) => cb(snap.docs.map((d) => d.data() as Reflection)),
    onError,
  )
}

export type ReflectionDraft = Pick<Reflection, 'workId' | 'workTitle' | 'workType' | 'themes' | 'text'> & { planId?: string | null }

/** Создать или обновить мысль (createdAt сохраняется при обновлении) */
export function saveReflection(uid: string, draft: ReflectionDraft, existing?: Reflection) {
  const now = Date.now()
  const data: Reflection = {
    workId: draft.workId,
    workTitle: draft.workTitle,
    workType: draft.workType,
    themes: draft.themes,
    text: draft.text.trim(),
    planId: draft.planId ?? existing?.planId ?? null,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
  }
  return setDoc(reflectionRef(uid, draft.workId), data)
}

export function deleteReflection(uid: string, workId: string) {
  return deleteDoc(reflectionRef(uid, workId))
}

/* ---------- Гость ---------- */

type GuestMap = Record<string, { text: string; updatedAt: number }>

export const getGuestReflection = (workId: string) =>
  storage.get<GuestMap>(StorageKeys.guestReflections, {})[workId]?.text ?? ''

export function setGuestReflection(workId: string, text: string) {
  const map = storage.get<GuestMap>(StorageKeys.guestReflections, {})
  if (text.trim()) map[workId] = { text, updatedAt: Date.now() }
  else delete map[workId]
  storage.set(StorageKeys.guestReflections, map)
}
