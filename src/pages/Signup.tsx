import { AlertCircle, Check, X } from 'lucide-react'
import { useState, type ChangeEvent, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { AuthLayout } from '../components/auth/AuthLayout'
import { Button, TextField } from '../components/common/FormField'
import { Loader } from '../components/common/Loader'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { useLang } from '../i18n/LangContext'
import type { UiKey } from '../i18n/ui'
import { authErrorKey } from '../services/authService'
import { hasErrors, passwordChecks, validateSignup, type Errors, type SignupValues } from '../services/validation'

/** Живой чек-лист требований к паролю */
function PasswordRules({ password }: { password: string }) {
  const { t } = useLang()
  const checks = passwordChecks(password)
  const rules: [boolean, UiKey][] = [
    [checks.length, 'v.pwLength'],
    [checks.number, 'v.pwNumber'],
    [checks.special, 'v.pwSpecial'],
  ]
  return (
    <ul className="mt-1 space-y-0.5">
      {rules.map(([ok, key]) => (
        <li key={key} className={`flex items-center gap-1.5 ${ok ? 'text-forest' : 'text-ink-soft'}`}>
          {ok ? <Check size={12} /> : <X size={12} />} {t(key)}
        </li>
      ))}
    </ul>
  )
}

export default function Signup() {
  const { t } = useLang()
  const { user, initializing, signUp } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const state = useLocation().state as { from?: string } | null

  const [values, setValues] = useState<SignupValues>({ name: '', email: '', password: '', confirm: '' })
  const [errors, setErrors] = useState<Errors<SignupValues>>({})
  const [submitError, setSubmitError] = useState<UiKey | null>(null)
  const [submitting, setSubmitting] = useState(false)

  if (initializing) return <Loader page label={t('auth.checking')} />
  if (user && !submitting) return <Navigate to={state?.from ?? '/dashboard'} replace />

  const set = (field: keyof SignupValues) => (e: ChangeEvent<HTMLInputElement>) => {
    setValues((v) => ({ ...v, [field]: e.target.value }))
    if (errors[field]) setErrors((er) => ({ ...er, [field]: undefined }))
  }

  // проверка поля при уходе из него — подсказка появляется сразу, а не только после отправки
  const onBlur = (field: keyof SignupValues) => () => {
    if (!values[field]) return
    const found = validateSignup(values)
    setErrors((er) => ({ ...er, [field]: found[field] }))
  }

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const found = validateSignup(values)
    setErrors(found)
    setSubmitError(null)
    if (hasErrors(found)) return
    setSubmitting(true)
    try {
      const u = await signUp(values.name, values.email, values.password)
      toast.success(t('auth.welcome', { name: u.displayName }))
      navigate(state?.from ?? '/plans', { replace: true })
    } catch (err) {
      setSubmitError(authErrorKey(err))
      setSubmitting(false)
    }
  }

  const err = (f: keyof SignupValues) => (errors[f] ? t(errors[f]!) : null)

  return (
    <AuthLayout title={t('auth.signupTitle')} lead={t('auth.signupLead')}>
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        <TextField label={t('auth.name')} autoComplete="name" value={values.name} onChange={set('name')} onBlur={onBlur('name')} error={err('name')} maxLength={40} />
        <TextField label={t('auth.email')} type="email" autoComplete="email" value={values.email} onChange={set('email')} onBlur={onBlur('email')} error={err('email')} />
        <TextField
          label={t('auth.password')}
          type="password"
          autoComplete="new-password"
          value={values.password}
          onChange={set('password')}
          onBlur={onBlur('password')}
          error={err('password')}
          hint={<PasswordRules password={values.password} />}
        />
        <TextField
          label={t('auth.confirm')}
          type="password"
          autoComplete="new-password"
          value={values.confirm}
          onChange={set('confirm')}
          onBlur={onBlur('confirm')}
          error={err('confirm')}
        />
        {submitError && (
          <p className="flex items-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
            <AlertCircle size={16} /> {t(submitError)}
          </p>
        )}
        <Button type="submit" loading={submitting} className="w-full py-3">
          {t('auth.submitSignup')}
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-ink-soft">
        {t('auth.haveAccount')}{' '}
        <Link to="/login" state={state} className="font-semibold text-forest hover:underline">
          {t('nav.login')}
        </Link>
      </p>
    </AuthLayout>
  )
}
