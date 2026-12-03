/**
 * Правила валидации форм. Возвращают ключ перевода ошибки (UiKey) или null.
 * Те же ограничения для планов продублированы на сервере в firestore.rules.
 */
import type { UiKey } from '../i18n/ui'
import type { PlanInput } from '../types/models'

export type Errors<T> = Partial<Record<keyof T, UiKey>>

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const SPECIAL_RE = /[^A-Za-z0-9\s]/

export function validateEmail(email: string): UiKey | null {
  if (!email.trim()) return 'v.required'
  return EMAIL_RE.test(email.trim()) ? null : 'v.email'
}

/** Пароль: ≥ 8 символов, хотя бы одна цифра и один спецсимвол */
export function validatePassword(password: string): UiKey | null {
  if (!password) return 'v.required'
  if (password.length < 8) return 'v.pwLength'
  if (!/\d/.test(password)) return 'v.pwNumber'
  if (!SPECIAL_RE.test(password)) return 'v.pwSpecial'
  return null
}

/** Для индикатора сложности пароля в форме регистрации */
export function passwordChecks(password: string) {
  return {
    length: password.length >= 8,
    number: /\d/.test(password),
    special: SPECIAL_RE.test(password),
  }
}

export type SignupValues = { name: string; email: string; password: string; confirm: string }
export type LoginValues = { email: string; password: string }

export function validateSignup(v: SignupValues): Errors<SignupValues> {
  const errors: Errors<SignupValues> = {}
  const name = v.name.trim()
  if (!name) errors.name = 'v.required'
  else if (name.length < 2 || name.length > 40) errors.name = 'v.name'
  const email = validateEmail(v.email)
  if (email) errors.email = email
  const password = validatePassword(v.password)
  if (password) errors.password = password
  if (!v.confirm) errors.confirm = 'v.required'
  else if (v.confirm !== v.password) errors.confirm = 'v.pwMatch'
  return errors
}

export function validateLogin(v: LoginValues): Errors<LoginValues> {
  const errors: Errors<LoginValues> = {}
  const email = validateEmail(v.email)
  if (email) errors.email = email
  if (!v.password) errors.password = 'v.required'
  return errors
}

export const todayIso = () => {
  const d = new Date()
  return new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 10)
}

/** @param isNew при редактировании старого плана прошедший дедлайн допустим */
export function validatePlan(v: PlanInput, isNew: boolean): Errors<PlanInput> {
  const errors: Errors<PlanInput> = {}
  const title = v.title.trim()
  if (!title) errors.title = 'v.required'
  else if (title.length < 3 || title.length > 60) errors.title = 'v.planTitle'
  if (v.goal.length > 300) errors.goal = 'v.planGoal'
  if (!v.deadline) errors.deadline = 'v.required'
  else if (isNew && v.deadline < todayIso()) errors.deadline = 'v.deadline'
  if (!Number.isInteger(v.dailyMinutes) || v.dailyMinutes < 5 || v.dailyMinutes > 180) errors.dailyMinutes = 'v.daily'
  return errors
}

export const REFLECTION_MIN = 20
export const REFLECTION_MAX = 2000

export function validateReflection(text: string): UiKey | null {
  const len = text.trim().length
  if (len < REFLECTION_MIN) return 'v.reflection'
  if (len > REFLECTION_MAX) return 'v.reflectionMax'
  return null
}

export const hasErrors = (errors: object) => Object.keys(errors).length > 0
