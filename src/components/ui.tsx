import { motion } from 'framer-motion'
import { Cloud, Heart, Info, Smartphone } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { useFavorites } from '../context/FavoritesContext'
import { useToast } from '../context/ToastContext'
import { useWorkReflection } from '../hooks/useReflections'
import { useLang, type L } from '../i18n/LangContext'
import type { ThemeId, WorkType } from '../types/models'
import { Button } from './common/FormField'

/** Плавное появление блока при прокрутке */
export function Reveal({ children, delay = 0, className = '' }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  )
}

/** Небольшой орнамент-разделитель в казахском стиле */
export function Ornament({ className = '' }: { className?: string }) {
  return (
    <svg className={className} width="120" height="18" viewBox="0 0 120 18" fill="none" aria-hidden="true">
      <path d="M0 9h44M76 9h44" stroke="currentColor" strokeWidth="1" />
      <path
        d="M60 1c4 4 4 6 0 8-4-2-4-4 0-8zm0 16c-4-4-4-6 0-8 4 2 4 4 0 8zM50 9c3-3 5-3 8 0-3 3-5 3-8 0zm20 0c-3 3-5 3-8 0 3-3 5-3 8 0z"
        fill="currentColor"
      />
    </svg>
  )
}

export function Kicker({ children }: { children: ReactNode }) {
  return <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">{children}</p>
}

/** Шапка внутренней страницы */
export function PageHeader({ kicker, title, lead, children }: { kicker: string; title: string; lead?: string; children?: ReactNode }) {
  return (
    <header className="border-b border-sand bg-paper ornament-bg">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <Reveal>
          <Kicker>{kicker}</Kicker>
          <h1 className="mt-3 font-serif text-4xl font-semibold leading-tight text-ink sm:text-6xl">{title}</h1>
          {lead && <p className="mt-4 max-w-2xl text-lg text-ink-soft">{lead}</p>}
          <Ornament className="mt-6 text-gold" />
          {children}
        </Reveal>
      </div>
    </header>
  )
}

export function FavButton({ id, compact = false }: { id: string; compact?: boolean }) {
  const { isFav, toggle } = useFavorites()
  const { t } = useLang()
  const active = isFav(id)
  const label = active ? t('common.removeFav') : t('common.addFav')
  const size = compact ? 'h-8 w-8 justify-center' : 'px-4 py-2 text-sm'
  const tone = active ? 'border-forest bg-forest text-paper' : 'border-sand bg-paper text-ink-soft hover:border-forest hover:text-forest'
  return (
    <button
      type="button"
      onClick={() => void toggle(id)}
      aria-pressed={active}
      aria-label={label}
      title={label}
      className={`inline-flex items-center gap-2 rounded-full border transition ${size} ${tone}`}
    >
      <Heart size={compact ? 14 : 16} fill={active ? 'currentColor' : 'none'} />
      {!compact && <span className="hidden sm:inline">{label}</span>}
    </button>
  )
}

/** Пометка, что текст — интерпретация, а не слова Абая */
export function InterpretationNote({ text }: { text?: string }) {
  const { t } = useLang()
  return (
    <p className="flex items-start gap-2 rounded-xl bg-sand/60 px-4 py-3 text-sm text-ink-soft">
      <Info size={16} className="mt-0.5 shrink-0 text-gold" />
      {text ?? t('common.interpretationNote')}
    </p>
  )
}

/**
 * Поле «Как ты понимаешь эту мысль?».
 * Гость — сохраняется на устройстве, пользователь — в аккаунте (Firestore).
 */
export function Reflection({ work, question }: { work: { id: string; title: L; type: WorkType; themes: ThemeId[] }; question: string }) {
  const { t } = useLang()
  const toast = useToast()
  const { text, save, synced } = useWorkReflection(work)
  const [draft, setDraft] = useState(text)
  const [saving, setSaving] = useState(false)

  // когда сохранённый текст загрузился или изменился — показываем его в поле
  useEffect(() => setDraft(text), [text])

  const onSave = async () => {
    setSaving(true)
    try {
      await save(draft)
      toast.success(t('common.answerSaved'))
    } catch {
      toast.error(t('err.unknown'))
    } finally {
      setSaving(false)
    }
  }

  const fieldId = `refl-${work.id}`
  return (
    <section className="rounded-2xl border border-gold/40 bg-paper p-6">
      <Kicker>{t('common.question')}</Kicker>
      <p className="mt-2 font-serif text-2xl text-ink">{question}</p>
      <label className="mt-4 block text-sm text-ink-soft" htmlFor={fieldId}>
        {t('common.yourAnswer')}
      </label>
      <textarea
        id={fieldId}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        rows={3}
        maxLength={2000}
        className="mt-2 w-full resize-y rounded-xl border border-sand bg-milk p-3 text-ink outline-none focus:border-forest"
      />
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <p className="inline-flex items-center gap-1.5 text-xs text-ink-soft">
          {synced ? <Cloud size={14} /> : <Smartphone size={14} />} {synced ? t('refl.cloud') : t('refl.local')}
        </p>
        <Button onClick={onSave} loading={saving} disabled={draft.trim() === text.trim()}>
          {t('common.save')}
        </Button>
      </div>
    </section>
  )
}
