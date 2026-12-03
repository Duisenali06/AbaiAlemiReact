import { useState, type FormEvent } from 'react'
import { useLang } from '../../i18n/LangContext'
import { authErrorKey } from '../../services/authService'
import { hasErrors, todayIso, validatePlan, type Errors } from '../../services/validation'
import type { Plan, PlanInput } from '../../types/models'
import { Button, TextArea, TextField } from '../common/FormField'

const inDays = (n: number) => {
  const d = new Date(Date.now() + n * 86_400_000)
  return new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 10)
}

/** Форма создания/редактирования плана (переиспользуется в модальном окне) */
export function PlanForm({ initial, onSubmit, onCancel }: { initial?: Plan; onSubmit: (input: PlanInput) => Promise<unknown>; onCancel: () => void }) {
  const { t } = useLang()
  const isNew = !initial
  const [values, setValues] = useState<PlanInput>({
    title: initial?.title ?? '',
    goal: initial?.goal ?? '',
    deadline: initial?.deadline ?? inDays(30),
    dailyMinutes: initial?.dailyMinutes ?? 15,
  })
  const [errors, setErrors] = useState<Errors<PlanInput>>({})
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const set = <K extends keyof PlanInput>(field: K, value: PlanInput[K]) => {
    setValues((v) => ({ ...v, [field]: value }))
    if (errors[field]) setErrors((e) => ({ ...e, [field]: undefined }))
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const found = validatePlan(values, isNew)
    setErrors(found)
    if (hasErrors(found)) return
    setSaving(true)
    setSubmitError(null)
    try {
      await onSubmit(values)
    } catch (err) {
      setSubmitError(t(authErrorKey(err)))
      setSaving(false)
    }
  }

  const err = (f: keyof PlanInput) => (errors[f] ? t(errors[f]!) : null)

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <TextField
        label={t('plans.fieldTitle')}
        value={values.title}
        onChange={(e) => set('title', e.target.value)}
        placeholder={t('plans.fieldTitlePh')}
        error={err('title')}
        maxLength={60}
        autoFocus
      />
      <TextArea
        label={t('plans.fieldGoal')}
        value={values.goal}
        onChange={(e) => set('goal', e.target.value)}
        placeholder={t('plans.fieldGoalPh')}
        error={err('goal')}
        rows={3}
        hint={`${values.goal.length}/300`}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label={t('plans.fieldDeadline')}
          type="date"
          min={isNew ? todayIso() : undefined}
          value={values.deadline}
          onChange={(e) => set('deadline', e.target.value)}
          error={err('deadline')}
        />
        <TextField
          label={t('plans.fieldDaily')}
          type="number"
          min={5}
          max={180}
          step={5}
          value={values.dailyMinutes}
          onChange={(e) => set('dailyMinutes', Number(e.target.value))}
          error={err('dailyMinutes')}
        />
      </div>
      {submitError && (
        <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
          {submitError}
        </p>
      )}
      <div className="flex justify-end gap-2 pt-2">
        <Button variant="secondary" onClick={onCancel}>
          {t('common.cancel')}
        </Button>
        <Button type="submit" loading={saving}>
          {isNew ? t('common.create') : t('common.save')}
        </Button>
      </div>
    </form>
  )
}
