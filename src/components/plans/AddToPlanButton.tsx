import { Check, ListPlus } from 'lucide-react'
import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { usePlans } from '../../hooks/usePlans'
import { useLang } from '../../i18n/LangContext'
import { authErrorKey } from '../../services/authService'
import type { WorkSummary } from '../../types/models'
import { Button } from '../common/FormField'
import { Loader } from '../common/Loader'
import { Modal } from '../common/Modal'

/** Кнопка «Добавить в план» на странице произведения — связь произведения и плана */
export function AddToPlanButton({ work }: { work: Pick<WorkSummary, 'id' | 'title' | 'minutes'> }) {
  const { user } = useAuth()
  const { t, l } = useLang()
  const location = useLocation()
  const [open, setOpen] = useState(false)

  if (!user) {
    return (
      <Link to="/login" state={{ from: location.pathname }} className="inline-flex items-center gap-2 rounded-full border border-sand bg-paper px-4 py-2 text-sm text-ink-soft hover:border-forest hover:text-forest" title={t('work.loginToPlan')}>
        <ListPlus size={16} /> <span className="hidden sm:inline">{t('work.addToPlan')}</span>
      </Link>
    )
  }

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="inline-flex items-center gap-2 rounded-full border border-sand bg-paper px-4 py-2 text-sm text-ink-soft hover:border-forest hover:text-forest">
        <ListPlus size={16} /> <span className="hidden sm:inline">{t('work.addToPlan')}</span>
      </button>
      <Modal open={open} title={t('work.choosePlan')} onClose={() => setOpen(false)}>
        {open && <PlanChooser work={work} onDone={() => setOpen(false)} />}
        <p className="sr-only">{l(work.title)}</p>
      </Modal>
    </>
  )
}

function PlanChooser({ work, onDone }: { work: Pick<WorkSummary, 'id' | 'title' | 'minutes'>; onDone: () => void }) {
  const { t } = useLang()
  const toast = useToast()
  const { plans, loading, addWork } = usePlans()
  const [busy, setBusy] = useState<string | null>(null)

  if (loading) return <Loader />
  if (!plans.length)
    return (
      <div className="text-center">
        <p className="text-ink-soft">{t('work.noPlans')}</p>
        <Link to="/plans?new=1" className="mt-4 inline-block rounded-full bg-forest px-5 py-2.5 text-sm text-paper hover:bg-forest-dark">
          {t('work.createPlan')}
        </Link>
      </div>
    )

  return (
    <ul className="space-y-2">
      {plans.map((p) => {
        const inPlan = p.workIds.includes(work.id)
        return (
          <li key={p.id} className="flex items-center justify-between gap-3 rounded-2xl border border-sand bg-milk p-4">
            <div>
              <p className="font-serif text-xl font-semibold">{p.title}</p>
              <p className="text-xs text-ink-soft">{t('plans.worksCount', { n: p.workIds.length })}</p>
            </div>
            {inPlan ? (
              <span className="inline-flex items-center gap-1 text-sm text-forest">
                <Check size={16} /> {t('work.inPlan')}
              </span>
            ) : (
              <Button
                loading={busy === p.id}
                onClick={async () => {
                  setBusy(p.id)
                  try {
                    await addWork(p, work)
                    toast.success(t('work.addedToPlan', { name: p.title }))
                    onDone()
                  } catch (e) {
                    toast.error(t(authErrorKey(e)))
                  } finally {
                    setBusy(null)
                  }
                }}
              >
                {t('plan.add')}
              </Button>
            )}
          </li>
        )
      })}
    </ul>
  )
}
