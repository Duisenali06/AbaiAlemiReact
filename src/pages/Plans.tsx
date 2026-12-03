import { Plus } from 'lucide-react'
import { useCallback, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Button } from '../components/common/FormField'
import { CardSkeletons } from '../components/common/Loader'
import { ConfirmDialog, Modal } from '../components/common/Modal'
import { EmptyState, ErrorState } from '../components/common/States'
import { PlanCard } from '../components/plans/PlanCard'
import { PlanForm } from '../components/plans/PlanForm'
import { PageHeader, Reveal } from '../components/ui'
import { useToast } from '../context/ToastContext'
import { usePlans } from '../hooks/usePlans'
import { useLang } from '../i18n/LangContext'
import { authErrorKey } from '../services/authService'
import { planProgress } from '../services/plansService'
import type { Plan, PlanInput, PlanStatus } from '../types/models'

type Filter = 'all' | PlanStatus
type Sort = 'created' | 'deadline' | 'progress'

export default function Plans() {
  const { t } = useLang()
  const toast = useToast()
  const { plans, loading, error, create, update, remove } = usePlans()
  const [params, setParams] = useSearchParams()

  // Локальное UI-состояние страницы (не глобальное): фильтр, сортировка, модальные окна
  const [filter, setFilter] = useState<Filter>('all')
  const [sort, setSort] = useState<Sort>('created')
  const [editing, setEditing] = useState<Plan | null>(null)
  const [deleting, setDeleting] = useState<Plan | null>(null)
  const [deleteBusy, setDeleteBusy] = useState(false)
  const creating = params.get('new') === '1'

  const visible = useMemo(() => {
    const list = filter === 'all' ? plans : plans.filter((p) => p.status === filter)
    const sorted = [...list]
    if (sort === 'deadline') sorted.sort((a, b) => a.deadline.localeCompare(b.deadline))
    if (sort === 'progress') sorted.sort((a, b) => planProgress(b).percent - planProgress(a).percent)
    return sorted
  }, [plans, filter, sort])

  const openCreate = useCallback(() => setParams({ new: '1' }), [setParams])
  const closeCreate = useCallback(() => setParams({}, { replace: true }), [setParams])
  const closeEdit = useCallback(() => setEditing(null), [])
  const closeDelete = useCallback(() => setDeleting(null), [])

  const onCreate = async (input: PlanInput) => {
    await create(input)
    toast.success(t('plans.created'))
    closeCreate()
  }

  const onUpdate = async (input: PlanInput) => {
    if (!editing) return
    await update(editing.id, input)
    toast.success(t('plans.updated'))
    setEditing(null)
  }

  const onDelete = async () => {
    if (!deleting) return
    setDeleteBusy(true)
    try {
      await remove(deleting.id)
      toast.success(t('plans.deleted'))
      setDeleting(null)
    } catch (e) {
      toast.error(t(authErrorKey(e)))
    } finally {
      setDeleteBusy(false)
    }
  }

  const filters: [Filter, string][] = [
    ['all', t('plans.filterAll')],
    ['active', t('plans.active')],
    ['completed', t('plans.done')],
  ]

  return (
    <>
      <PageHeader kicker={t('plans.kicker')} title={t('plans.title')} lead={t('plans.lead')}>
        <Button onClick={openCreate} className="mt-6">
          <Plus size={18} /> {t('plans.new')}
        </Button>
      </PageHeader>

      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-2" role="group" aria-label={t('works.filters')}>
            {filters.map(([value, label]) => (
              <button
                key={value}
                type="button"
                aria-pressed={filter === value}
                onClick={() => setFilter(value)}
                className={`rounded-full px-4 py-2 text-sm transition ${filter === value ? 'bg-forest text-paper' : 'border border-sand bg-paper text-ink-soft hover:text-forest'}`}
              >
                {label}
              </button>
            ))}
          </div>
          <label className="inline-flex items-center gap-2 text-sm text-ink-soft">
            {t('sort.label')}
            <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="rounded-full border border-sand bg-paper px-3 py-2 outline-none focus:border-forest">
              <option value="created">{t('plans.sortCreated')}</option>
              <option value="deadline">{t('plans.sortDeadline')}</option>
              <option value="progress">{t('plans.sortProgress')}</option>
            </select>
          </label>
        </div>

        <div className="mt-8">
          {error ? (
            <ErrorState error={error} />
          ) : loading ? (
            <CardSkeletons count={3} />
          ) : visible.length === 0 ? (
            <EmptyState text={t('plans.empty')} action={<Button onClick={openCreate}>{t('plans.new')}</Button>} />
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {visible.map((p, i) => (
                <Reveal key={p.id} delay={(i % 3) * 0.05}>
                  <PlanCard plan={p} onEdit={() => setEditing(p)} onDelete={() => setDeleting(p)} />
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      <Modal open={creating} title={t('plans.new')} onClose={closeCreate}>
        <PlanForm onSubmit={onCreate} onCancel={closeCreate} />
      </Modal>
      <Modal open={!!editing} title={t('plans.edit')} onClose={closeEdit}>
        {editing && <PlanForm key={editing.id} initial={editing} onSubmit={onUpdate} onCancel={closeEdit} />}
      </Modal>
      <ConfirmDialog open={!!deleting} text={t('plans.confirmDelete', { name: deleting?.title ?? '' })} loading={deleteBusy} onConfirm={onDelete} onClose={closeDelete} />
    </>
  )
}
