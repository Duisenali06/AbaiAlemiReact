import { RotateCcw, WifiOff } from 'lucide-react'
import { useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Ornament } from '../components/ui'
import { useOnlineStatus } from '../hooks/useOnlineStatus'
import { useLang } from '../i18n/LangContext'

/** Отдельная офлайн-страница: показывается, когда нужных данных нет ни в сети, ни в кэше */
export default function Offline() {
  const { t } = useLang()
  const online = useOnlineStatus()
  const navigate = useNavigate()
  const from = (useLocation().state as { from?: string } | null)?.from

  // соединение вернулось — возвращаем пользователя туда, откуда он пришёл
  useEffect(() => {
    if (online && from) navigate(from, { replace: true })
  }, [online, from, navigate])

  const cached = [
    { to: '/', label: t('nav.home') },
    { to: '/biography', label: t('nav.bio') },
    { to: '/today', label: t('nav.today') },
    { to: '/world', label: t('nav.world') },
    { to: '/quiz', label: t('nav.quiz') },
    { to: '/plans', label: t('nav.plans') },
  ]

  return (
    <section className="mx-auto max-w-xl px-4 py-24 text-center">
      <span className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-forest text-gold-light">
        <WifiOff size={36} />
      </span>
      <h1 className="mt-6 font-serif text-5xl font-semibold">{t('offline.title')}</h1>
      <Ornament className="mx-auto mt-4 text-gold" />
      <p className="mt-6 text-lg text-ink-soft">{t('offline.text')}</p>
      <button
        type="button"
        onClick={() => (from ? navigate(from, { replace: true }) : window.location.reload())}
        className="mt-8 inline-flex items-center gap-2 rounded-full bg-forest px-6 py-3 text-paper hover:bg-forest-dark"
      >
        <RotateCcw size={18} /> {t('offline.retry')}
      </button>
      <div className="mt-12">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">{t('offline.available')}</p>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          {cached.map((c) => (
            <Link key={c.to} to={c.to} className="rounded-full border border-sand bg-paper px-4 py-2 text-sm hover:border-forest hover:text-forest">
              {c.label}
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
