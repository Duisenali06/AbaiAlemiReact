import { AlertCircle } from 'lucide-react'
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
import { hasErrors, validateLogin, type Errors, type LoginValues } from '../services/validation'

type From = { from?: string; reason?: string } | null

export default function Login() {
  const { t } = useLang()
  const { user, initializing, signIn } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const state = useLocation().state as From
  const redirectTo = state?.from && state.from !== '/login' ? state.from : '/dashboard'

  const [values, setValues] = useState<LoginValues>({ email: '', password: '' })
  const [errors, setErrors] = useState<Errors<LoginValues>>({})
  const [submitError, setSubmitError] = useState<UiKey | null>(null)
  const [submitting, setSubmitting] = useState(false)

  if (initializing) return <Loader page label={t('auth.checking')} />
  if (user && !submitting) return <Navigate to={redirectTo} replace />

  const set = (field: keyof LoginValues) => (e: ChangeEvent<HTMLInputElement>) => {
    setValues((v) => ({ ...v, [field]: e.target.value }))
    if (errors[field]) setErrors((er) => ({ ...er, [field]: undefined }))
  }

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const found = validateLogin(values)
    setErrors(found)
    setSubmitError(null)
    if (hasErrors(found)) return
    setSubmitting(true)
    try {
      const u = await signIn(values.email, values.password)
      toast.success(t('auth.welcome', { name: u.displayName }))
      navigate(redirectTo, { replace: true })
    } catch (err) {
      setSubmitError(authErrorKey(err))
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout title={t('auth.loginTitle')} lead={t('auth.loginLead')}>
      {state?.reason === 'auth' && <p className="mb-5 rounded-xl bg-sand/60 px-4 py-3 text-sm text-ink-soft">{t('auth.required')}</p>}
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        <TextField label={t('auth.email')} type="email" autoComplete="email" value={values.email} onChange={set('email')} error={errors.email && t(errors.email)} />
        <TextField
          label={t('auth.password')}
          type="password"
          autoComplete="current-password"
          value={values.password}
          onChange={set('password')}
          error={errors.password && t(errors.password)}
        />
        {submitError && (
          <p className="flex items-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
            <AlertCircle size={16} /> {t(submitError)}
          </p>
        )}
        <Button type="submit" loading={submitting} className="w-full py-3">
          {t('auth.submitLogin')}
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-ink-soft">
        {t('auth.noAccount')}{' '}
        <Link to="/signup" state={state} className="font-semibold text-forest hover:underline">
          {t('nav.signup')}
        </Link>
      </p>
    </AuthLayout>
  )
}
