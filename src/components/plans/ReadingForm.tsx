import { useState, type FormEvent } from 'react'
import { useLang } from '../../i18n/LangContext'
import { LONG_REFLECTION } from '../../services/levels'
import { REFLECTION_MAX, validateReflection } from '../../services/validation'
import { Button, TextArea } from '../common/FormField'

/** Форма «Прочитано»: рефлексия обязательна, валидация длины */
export function ReadingForm({ initial = '', onSubmit, onCancel }: { initial?: string; onSubmit: (text: string) => Promise<void>; onCancel: () => void }) {
  const { t } = useLang()
  const [text, setText] = useState(initial)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const invalid = validateReflection(text)
    if (invalid) return setError(t(invalid))
    setSaving(true)
    try {
      await onSubmit(text)
    } catch {
      setError(t('err.unknown'))
      setSaving(false)
    }
  }

  const len = text.trim().length
  return (
    <form onSubmit={submit} noValidate className="mt-4 space-y-3 rounded-2xl bg-milk p-4">
      <TextArea
        label={t('plan.reflectionPrompt')}
        value={text}
        onChange={(e) => {
          setText(e.target.value)
          if (error) setError(null)
        }}
        rows={4}
        maxLength={REFLECTION_MAX}
        error={error}
        hint={
          <span className={len >= LONG_REFLECTION ? 'text-forest' : ''}>
            {t('plan.reflectionHint')} ({len})
          </span>
        }
        autoFocus
      />
      <div className="flex justify-end gap-2">
        <Button variant="secondary" onClick={onCancel}>
          {t('common.cancel')}
        </Button>
        <Button type="submit" loading={saving}>
          {t('plan.complete')}
        </Button>
      </div>
    </form>
  )
}
