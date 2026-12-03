import { useId, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react'

type FieldProps = { label: string; error?: string | null; hint?: ReactNode; children: (id: string, describedBy?: string) => ReactNode }

/** Обёртка поля: подпись, подсказка, ошибка, aria-атрибуты */
function Field({ label, error, hint, children }: FieldProps) {
  const id = useId()
  const hintId = `${id}-hint`
  const errorId = `${id}-error`
  const describedBy = [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(' ') || undefined
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-ink">
        {label}
      </label>
      {children(id, describedBy)}
      {hint && !error && (
        <div id={hintId} className="mt-1.5 text-xs text-ink-soft">
          {hint}
        </div>
      )}
      {error && (
        <p id={errorId} className="mt-1.5 text-xs font-medium text-red-700" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}

const control = (error?: string | null) =>
  `w-full rounded-xl border bg-milk px-4 py-3 text-ink outline-none transition focus:border-forest focus:ring-2 focus:ring-forest/15 ${
    error ? 'border-red-400' : 'border-sand'
  }`

type Common = { label: string; error?: string | null; hint?: ReactNode }

export function TextField({ label, error, hint, ...props }: Common & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <Field label={label} error={error} hint={hint}>
      {(id, describedBy) => <input id={id} aria-invalid={!!error} aria-describedby={describedBy} className={control(error)} {...props} />}
    </Field>
  )
}

export function TextArea({ label, error, hint, ...props }: Common & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <Field label={label} error={error} hint={hint}>
      {(id, describedBy) => (
        <textarea id={id} aria-invalid={!!error} aria-describedby={describedBy} className={`${control(error)} resize-y`} {...props} />
      )}
    </Field>
  )
}

export function SelectField({ label, error, hint, children, ...props }: Common & SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <Field label={label} error={error} hint={hint}>
      {(id, describedBy) => (
        <select id={id} aria-invalid={!!error} aria-describedby={describedBy} className={control(error)} {...props}>
          {children}
        </select>
      )}
    </Field>
  )
}

/** Кнопка с состоянием загрузки */
export function Button({
  loading,
  variant = 'primary',
  children,
  className = '',
  ...props
}: { loading?: boolean; variant?: 'primary' | 'secondary' | 'danger' | 'ghost' } & ButtonHTMLAttributes<HTMLButtonElement>) {
  const variants = {
    primary: 'bg-forest text-paper hover:bg-forest-dark',
    secondary: 'border border-sand bg-paper text-ink hover:border-forest hover:text-forest',
    danger: 'bg-red-700 text-white hover:bg-red-800',
    ghost: 'text-ink-soft hover:bg-sand/60 hover:text-forest',
  }
  return (
    <button
      type="button"
      disabled={loading || props.disabled}
      className={`inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-60 ${variants[variant]} ${className}`}
      {...props}
    >
      {loading && <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />}
      {children}
    </button>
  )
}
