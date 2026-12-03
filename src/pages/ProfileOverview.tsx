import { BookCheck, Heart, ListChecks, MessageSquareQuote, Trophy } from 'lucide-react'
import { useState, type FormEvent, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Button, TextField } from '../components/common/FormField'
import { LevelCard } from '../components/plans/LevelCard'
import { Kicker } from '../components/ui'
import { useAuth } from '../context/AuthContext'
import { useFavorites } from '../context/FavoritesContext'
import { useToast } from '../context/ToastContext'
import { usePlans, usePlansSummary } from '../hooks/usePlans'
import { useReflections } from '../hooks/useReflections'
import { useLang } from '../i18n/LangContext'
import { authErrorKey } from '../services/authService'
import { updateDisplayName } from '../services/profileService'

function Stat({ icon, label, value, to }: { icon: ReactNode; label: string; value: ReactNode; to?: string }) {
  const body = (
    <>
      <span className="text-gold">{icon}</span>
      <p className="mt-3 font-serif text-4xl font-semibold text-forest">{value}</p>
      <p className="text-sm text-ink-soft">{label}</p>
    </>
  )
  return to ? (
    <Link to={to} className="rounded-2xl border border-sand bg-paper p-5 transition hover:border-gold/60 hover:shadow-md">
      {body}
    </Link>
  ) : (
    <div className="rounded-2xl border border-sand bg-paper p-5">{body}</div>
  )
}

function NameForm({ uid, current }: { uid: string; current: string }) {
  const { t } = useLang()
  const toast = useToast()
  const [name, setName] = useState(current)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const v = name.trim()
    if (v.length < 2 || v.length > 40) return setError(t('v.name'))
    setSaving(true)
    try {
      await updateDisplayName(uid, v)
      toast.success(t('profile.nameSaved'))
    } catch (err) {
      setError(t(authErrorKey(err)))
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-3 sm:flex-row sm:items-end">
      <div className="flex-1">
        <TextField label={t('profile.editName')} value={name} maxLength={40} onChange={(e) => (setName(e.target.value), setError(null))} error={error} />
      </div>
      <Button type="submit" loading={saving} disabled={name.trim() === current}>
        {t('common.save')}
      </Button>
    </form>
  )
}

export default function ProfileOverview() {
  const { t, l, lang } = useLang()
  const { user, profile } = useAuth()
  const { ids: favIds } = useFavorites()
  const { plans } = usePlans()
  const summary = usePlansSummary(plans)
  const { items: reflections } = useReflections()

  if (!user) return null
  const since = profile?.createdAt ? new Date(profile.createdAt).toLocaleDateString(lang === 'ru' ? 'ru-RU' : 'kk-KZ', { day: 'numeric', month: 'long', year: 'numeric' }) : '—'

  return (
    <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
      <div className="space-y-8">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          <Stat icon={<BookCheck size={22} />} label={t('profile.readCount')} value={profile?.readCount ?? 0} to="/dashboard" />
          <Stat icon={<ListChecks size={22} />} label={t('profile.plansCount')} value={plans.length} to="/plans" />
          <Stat icon={<MessageSquareQuote size={22} />} label={t('profile.reflCount')} value={reflections.length} to="/profile/reflections" />
          <Stat icon={<Heart size={22} />} label={t('profile.favorites')} value={favIds.length} to="/profile/favorites" />
        </div>

        <section>
          <Kicker>{t('profile.recent')}</Kicker>
          {reflections.length === 0 ? (
            <p className="mt-3 rounded-2xl border border-dashed border-sand bg-paper p-6 text-ink-soft">{t('profile.noReflections')}</p>
          ) : (
            <ul className="mt-3 space-y-3">
              {reflections.slice(0, 3).map((r) => (
                <li key={r.workId} className="rounded-2xl border border-sand bg-paper p-5">
                  <Link to={`/works/${r.workId}`} className="font-serif text-xl font-semibold hover:text-forest">
                    {l(r.workTitle)}
                  </Link>
                  <p className="mt-2 line-clamp-2 text-ink-soft">{r.text}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <aside className="space-y-5">
        <LevelCard xp={profile?.xp ?? 0} />
        <div className="rounded-2xl border border-sand bg-paper p-6">
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-ink-soft">{t('auth.email')}</dt>
              <dd className="font-medium">{user.email}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-ink-soft">{t('profile.memberSince')}</dt>
              <dd className="font-medium">{since}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="inline-flex items-center gap-1 text-ink-soft">
                <Trophy size={14} /> {t('quiz.best')}
              </dt>
              <dd className="font-medium">{profile?.quizBest ?? 0}/100</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-ink-soft">{t('dash.activePlans')}</dt>
              <dd className="font-medium">
                {summary.active} · {t('dash.plansDone', { n: summary.done })}
              </dd>
            </div>
          </dl>
          <div className="mt-6 border-t border-sand pt-5">
            <NameForm key={user.displayName} uid={user.uid} current={profile?.displayName ?? user.displayName} />
          </div>
        </div>
      </aside>
    </div>
  )
}
