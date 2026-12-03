import { Pencil, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Button, TextArea } from '../components/common/FormField'
import { Loader } from '../components/common/Loader'
import { ConfirmDialog } from '../components/common/Modal'
import { EmptyState, ErrorState } from '../components/common/States'
import { useToast } from '../context/ToastContext'
import { useReflections } from '../hooks/useReflections'
import { useLang } from '../i18n/LangContext'
import { authErrorKey } from '../services/authService'
import { validateReflection } from '../services/validation'
import type { Reflection } from '../types/models'

function ReflectionItem({ item, onSave, onDelete }: { item: Reflection; onSave: (text: string) => Promise<void>; onDelete: () => void }) {
  const { t, l, lang } = useLang()
  const [editing, setEditing] = useState(false)
  const [text, setText] = useState(item.text)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const save = async () => {
    const invalid = validateReflection(text)
    if (invalid) return setError(t(invalid))
    setSaving(true)
    try {
      await onSave(text)
      setEditing(false)
    } catch {
      /* ошибка уже показана уведомлением */
    } finally {
      setSaving(false)
    }
  }

  return (
    <li className="rounded-2xl border border-sand bg-paper p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <Link to={`/works/${item.workId}`} className="font-serif text-2xl font-semibold hover:text-forest">
            {l(item.workTitle)}
          </Link>
          <p className="text-xs text-ink-soft">
            {new Date(item.updatedAt).toLocaleDateString(lang === 'ru' ? 'ru-RU' : 'kk-KZ')} · {item.themes.map((th) => t(`theme.${th}`)).join(', ')}
          </p>
        </div>
        {!editing && (
          <div className="flex gap-1">
            <button type="button" onClick={() => setEditing(true)} className="grid h-9 w-9 place-items-center rounded-full text-ink-soft hover:bg-sand hover:text-forest" aria-label={t('common.edit')}>
              <Pencil size={15} />
            </button>
            <button type="button" onClick={onDelete} className="grid h-9 w-9 place-items-center rounded-full text-ink-soft hover:bg-red-50 hover:text-red-700" aria-label={t('common.delete')}>
              <Trash2 size={15} />
            </button>
          </div>
        )}
      </div>
      {editing ? (
        <div className="mt-3 space-y-3">
          <TextArea label={t('plan.myReflection')} value={text} onChange={(e) => (setText(e.target.value), setError(null))} rows={4} error={error} />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => (setEditing(false), setText(item.text))}>
              {t('common.cancel')}
            </Button>
            <Button onClick={save} loading={saving}>
              {t('common.save')}
            </Button>
          </div>
        </div>
      ) : (
        <p className="mt-3 whitespace-pre-line text-ink-soft">{item.text}</p>
      )}
    </li>
  )
}

/** Вкладка профиля «Мои мысли»: просмотр, редактирование, удаление */
export default function ProfileReflections() {
  const { t } = useLang()
  const toast = useToast()
  const { items, loading, error, update, remove } = useReflections()
  const [deleting, setDeleting] = useState<Reflection | null>(null)
  const [busy, setBusy] = useState(false)

  if (error) return <ErrorState error={error} />
  if (loading) return <Loader />
  if (!items.length)
    return (
      <EmptyState
        text={t('profile.noReflections')}
        action={
          <Link to="/plans" className="rounded-full bg-forest px-5 py-2.5 text-sm text-paper hover:bg-forest-dark">
            {t('nav.plans')}
          </Link>
        }
      />
    )

  return (
    <>
      <ul className="space-y-4">
        {items.map((r) => (
          <ReflectionItem
            key={r.workId}
            item={r}
            onSave={async (text) => {
              try {
                await update(r, text)
                toast.success(t('profile.reflUpdated'))
              } catch (e) {
                toast.error(t(authErrorKey(e)))
                throw e
              }
            }}
            onDelete={() => setDeleting(r)}
          />
        ))}
      </ul>
      <ConfirmDialog
        open={!!deleting}
        text={t('profile.confirmReflDelete')}
        loading={busy}
        onClose={() => setDeleting(null)}
        onConfirm={async () => {
          if (!deleting) return
          setBusy(true)
          try {
            await remove(deleting.workId)
            toast.success(t('profile.reflDeleted'))
            setDeleting(null)
          } catch (e) {
            toast.error(t(authErrorKey(e)))
          } finally {
            setBusy(false)
          }
        }}
      />
    </>
  )
}
