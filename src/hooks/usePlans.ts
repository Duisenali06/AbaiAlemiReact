import { useCallback, useEffect, useMemo, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import * as plansService from '../services/plansService'
import type { Plan, PlanInput, WorkSummary } from '../types/models'

type Status = { loading: boolean; error: unknown }

/**
 * CRUD планов чтения текущего пользователя.
 * Данные приходят из Firestore в реальном времени (onSnapshot) —
 * после create/update/delete список обновляется сам, без повторных запросов.
 */
export function usePlans() {
  const { user } = useAuth()
  const [plans, setPlans] = useState<Plan[]>([])
  const [status, setStatus] = useState<Status>({ loading: true, error: null })

  useEffect(() => {
    if (!user) {
      setPlans([])
      setStatus({ loading: false, error: null })
      return
    }
    setStatus({ loading: true, error: null })
    return plansService.subscribePlans(
      user.uid,
      (list) => {
        setPlans(list)
        setStatus({ loading: false, error: null })
      },
      (error) => setStatus({ loading: false, error }),
    )
  }, [user])

  const uid = user?.uid
  const requireUid = useCallback(() => {
    if (!uid) throw new Error('Not authenticated')
    return uid
  }, [uid])

  const create = useCallback((input: PlanInput) => plansService.createPlan(requireUid(), input), [requireUid])
  const update = useCallback((id: string, input: PlanInput) => plansService.updatePlan(requireUid(), id, input), [requireUid])
  const remove = useCallback((id: string) => plansService.deletePlan(requireUid(), id), [requireUid])

  const addWork = useCallback(
    (plan: Plan, work: Pick<WorkSummary, 'id' | 'title' | 'minutes'>) => plansService.addWorkToPlan(requireUid(), plan, work),
    [requireUid],
  )

  return { plans, ...status, create, update, remove, addWork }
}

/** Агрегаты по всем планам — для профиля и дашборда */
export function usePlansSummary(plans: Plan[]) {
  return useMemo(() => {
    const completedIds = new Set<string>()
    let active = 0
    let done = 0
    for (const p of plans) {
      p.completedIds.forEach((id) => completedIds.add(id))
      if (p.status === 'completed') done++
      else active++
    }
    return { active, done, completedIds: [...completedIds] }
  }, [plans])
}
