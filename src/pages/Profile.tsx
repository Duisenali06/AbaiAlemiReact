import { LogOut } from 'lucide-react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { Button } from '../components/common/FormField'
import { PageHeader } from '../components/ui'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { useLang } from '../i18n/LangContext'

/** Layout профиля: шапка + вкладки, содержимое вкладок — вложенные маршруты (Outlet) */
export default function Profile() {
  const { t } = useLang()
  const { user, signOut } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()

  const tabs = [
    { to: '/profile', label: t('profile.overview'), end: true },
    { to: '/profile/favorites', label: t('profile.favorites'), end: false },
    { to: '/profile/reflections', label: t('profile.reflections'), end: false },
  ]

  const onLogout = async () => {
    await signOut()
    toast.info(t('auth.loggedOut'))
    navigate('/')
  }

  return (
    <>
      <PageHeader kicker={t('profile.kicker')} title={user?.displayName ?? t('profile.title')} lead={user?.email}>
        <Button variant="secondary" onClick={onLogout} className="mt-6">
          <LogOut size={16} /> {t('nav.logout')}
        </Button>
      </PageHeader>
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <nav className="-mt-px flex gap-1 overflow-x-auto border-b border-sand" aria-label={t('profile.title')}>
          {tabs.map((tab) => (
            <NavLink
              key={tab.to}
              to={tab.to}
              end={tab.end}
              className={({ isActive }) =>
                `whitespace-nowrap border-b-2 px-4 py-3 text-sm font-medium transition ${isActive ? 'border-forest text-forest' : 'border-transparent text-ink-soft hover:text-forest'}`
              }
            >
              {tab.label}
            </NavLink>
          ))}
        </nav>
        <div className="py-10">
          <Outlet />
        </div>
      </div>
    </>
  )
}
