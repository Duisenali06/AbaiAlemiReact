import { useCallback, useEffect, useMemo, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { completeReading } from '../services/marathonService'
import * as plansService from '../services/plansService'
import type { Plan, Reflection, WorkSummary } from '../types/models'

/**
 * Хук бизнес-логики «Марафон чтения» для одного плана:
 * загрузка плана, добавление/удаление произведений, отметка «прочитано»
 * с рефлексией и начислением XP. Компонент только вызывает эти функции.
 */
export function useMarathon(planId: string | undefined, reflections: Reflection[]) {
  const { user, profile } = useAuth()
  const [plan, setPlan] = useState<Plan | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<unknown>(null)

  useEffect(() => {
    if (!user || !planId) return
    setLoading(true)
    return plansService.subscribePlan(
      user.uid,
      planId,
      (p) => {
        setPlan(p)
        setLoading(false)
      },
      (e) => {
        setError(e)
        setLoading(false)
      },
    )
  }, [user, planId])

  const progress = useMemo(() => (plan ? plansService.planProgress(plan) : null), [plan])

  const reflectionsById = useMemo(() => new Map(reflections.map((r) => [r.workId, r])), [reflections])

  const addWork = useCallback(
    (work: Pick<WorkSummary, 'id' | 'title' | 'minutes'>) => {
      if (!user || !plan) return Promise.reject(new Error('no plan'))
      return plansService.addWorkToPlan(user.uid, plan, work)
    },
    [user, plan],
  )

  const removeWork = useCallback(
    (workId: string) => {
      if (!user || !plan) return Promise.reject(new Error('no plan'))
      return plansService.removeWorkFromPlan(user.uid, plan, workId)
    },
    [user, plan],
  )

  const markRead = useCallback(
    (work: Pick<WorkSummary, 'id' | 'title' | 'type' | 'themes' | 'difficulty'>, text: string) => {
      if (!user || !plan) return Promise.reject(new Error('no plan'))
      return completeReading({
        uid: user.uid,
        plan,
        work,
        text,
        profile,
        existingReflection: reflectionsById.get(work.id),
      })
    },
    [user, plan, profile, reflectionsById],
  )

  return { plan, loading, error, progress, reflectionsById, addWork, removeWork, markRead }
}
