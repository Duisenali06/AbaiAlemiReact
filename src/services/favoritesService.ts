/**
 * Избранное.
 * Гость → localStorage (через storage.ts), пользователь → Firestore users/{uid}/favorites/{workId}.
 */
import { collection, deleteDoc, doc, onSnapshot, setDoc, writeBatch } from 'firebase/firestore'
import { requireDb } from '../config/firebase'
import type { Favorite } from '../types/models'
import { storage, StorageKeys } from './storage'

const favCol = (uid: string) => collection(requireDb(), 'users', uid, 'favorites')

/* ---------- Гость ---------- */

export const getGuestFavorites = () => storage.get<string[]>(StorageKeys.guestFavorites, [])
export const setGuestFavorites = (ids: string[]) => storage.set(StorageKeys.guestFavorites, ids)
export const clearGuestFavorites = () => storage.remove(StorageKeys.guestFavorites)

/* ---------- Пользователь ---------- */

export function subscribeFavorites(uid: string, cb: (favs: Favorite[]) => void, onError: (e: unknown) => void) {
  return onSnapshot(
    favCol(uid),
    (snap) => cb(snap.docs.map((d) => d.data() as Favorite).sort((a, b) => b.addedAt - a.addedAt)),
    onError,
  )
}

export function addFavorite(uid: string, workId: string) {
  return setDoc(doc(favCol(uid), workId), { workId, addedAt: Date.now() } satisfies Favorite)
}

export function removeFavorite(uid: string, workId: string) {
  return deleteDoc(doc(favCol(uid), workId))
}

/** После входа переносим гостевое избранное в аккаунт одной пакетной записью */
export async function mergeGuestFavorites(uid: string, ids: string[]) {
  if (!ids.length) return 0
  const batch = writeBatch(requireDb())
  const now = Date.now()
  ids.forEach((workId, i) => batch.set(doc(favCol(uid), workId), { workId, addedAt: now - i }, { merge: true }))
  await batch.commit()
  return ids.length
}
