import { AnimatePresence, motion } from 'framer-motion'
import { ChevronDown, Heart, LayoutDashboard, ListChecks, LogIn, LogOut, Menu, User, X } from 'lucide-react'
import { Suspense, useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useFavorites } from '../context/FavoritesContext'
import { useToast } from '../context/ToastContext'
import { useLang, type Lang } from '../i18n/LangContext'
import type { UiKey } from '../i18n/ui'
import { levelFor } from '../services/levels'
import { Loader } from './common/Loader'
import { InstallButton } from './pwa/InstallButton'
import { NetworkStatus } from './pwa/NetworkStatus'
import { UpdatePrompt } from './pwa/UpdatePrompt'
import { Ornament } from './ui'

const navItems: { to: string; key: UiKey }[] = [
  { to: '/works', key: 'nav.works' },
  { to: '/plans', key: 'nav.plans' },
  { to: '/biography', key: 'nav.bio' },
  { to: '/today', key: 'nav.today' },
  { to: '/music', key: 'nav.music' },
  { to: '/world', key: 'nav.world' },
  { to: '/quiz', key: 'nav.quiz' },
]

const accountItems: { to: string; key: UiKey; icon: typeof User }[] = [
  { to: '/dashboard', key: 'nav.dashboard', icon: LayoutDashboard },
  { to: '/plans', key: 'nav.plans', icon: ListChecks },
  { to: '/profile', key: 'nav.profile', icon: User },
]

function LangSwitch() {
  const { lang, setLang } = useLang()
  const options: Lang[] = ['kz', 'ru']
  return (
    <div className="flex rounded-full border border-sand bg-paper p-0.5 text-xs font-semibold" role="group" aria-label="Language">
      {options.map((o) => (
        <button
          key={o}
          type="button"
          onClick={() => setLang(o)}
          aria-pressed={lang === o}
          className={`rounded-full px-2.5 py-1.5 uppercase transition sm:px-3 ${lang === o ? 'bg-forest text-paper' : 'text-ink-soft hover:text-forest'}`}
        >
          {o}
        </button>
      ))}
    </div>
  )
}

/** Меню аккаунта: имя, уровень, ссылки и выход */
function UserMenu() {
  const { user, profile, initializing, signOut } = useAuth()
  const { t } = useLang()
  const toast = useToast()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const { pathname } = useLocation()

  useEffect(() => setOpen(false), [pathname])
  useEffect(() => {
    if (!open) return
    const close = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false)
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [open])

  if (initializing) return <span className="h-9 w-9 animate-pulse rounded-full bg-sand" aria-hidden="true" />
  if (!user)
    return (
      <Link to="/login" className="hidden items-center gap-1.5 rounded-full bg-forest px-4 py-2 text-sm font-medium text-paper hover:bg-forest-dark sm:inline-flex">
        <LogIn size={16} /> {t('nav.login')}
      </Link>
    )

  const level = levelFor(profile?.xp ?? 0)
  const onLogout = async () => {
    await signOut()
    toast.info(t('auth.loggedOut'))
    navigate('/')
  }

  return (
    <div className="relative" ref={ref}>
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-haspopup="menu" className="flex items-center gap-2 rounded-full border border-sand bg-paper py-1 pl-1 pr-2 hover:border-forest">
        <span className="grid h-7 w-7 place-items-center rounded-full bg-forest font-serif text-sm text-gold-light">{user.displayName.charAt(0).toUpperCase()}</span>
        <span className="hidden max-w-28 truncate text-sm font-medium md:inline">{user.displayName}</span>
        <ChevronDown size={14} className="text-ink-soft" />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="absolute right-0 top-12 z-50 w-64 overflow-hidden rounded-2xl border border-sand bg-paper shadow-xl"
          >
            <div className="border-b border-sand bg-milk px-4 py-3">
              <p className="truncate font-semibold">{user.displayName}</p>
              <p className="truncate text-xs text-ink-soft">{user.email}</p>
              <p className="mt-1 text-xs font-semibold text-gold">
                {t(level.key)} · {profile?.xp ?? 0} XP
              </p>
            </div>
            {accountItems.map((item) => (
              <Link key={item.to} to={item.to} role="menuitem" className="flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-sand/50">
                <item.icon size={16} className="text-forest" /> {t(item.key)}
              </Link>
            ))}
            <button type="button" role="menuitem" onClick={onLogout} className="flex w-full items-center gap-3 border-t border-sand px-4 py-2.5 text-sm text-red-800 hover:bg-red-50">
              <LogOut size={16} /> {t('nav.logout')}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function Header() {
  const { t } = useLang()
  const { user } = useAuth()
  const { ids } = useFavorites()
  const [open, setOpen] = useState(false)
  const location = useLocation()

  // Закрываем мобильное меню при переходе на другую страницу
  useEffect(() => setOpen(false), [location.pathname])

  const linkClass = ({ isActive }: { isActive: boolean }) => `text-sm transition hover:text-forest ${isActive ? 'font-semibold text-forest' : 'text-ink-soft'}`

  const mobileItems: { to: string; key: UiKey }[] = [
    ...navItems,
    ...(user ? accountItems.filter((a) => a.to !== '/plans') : [{ to: '/login', key: 'nav.login' as UiKey }, { to: '/signup', key: 'nav.signup' as UiKey }]),
    { to: '/about', key: 'nav.about' },
  ]

  return (
    <header className="sticky top-0 z-40 border-b border-sand/80 bg-milk/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link to="/" className="flex shrink-0 items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-forest font-serif text-xl text-gold-light">А</span>
          <span className="hidden font-serif text-xl font-semibold tracking-wide text-ink sm:inline">{t('brand.name')}</span>
        </Link>

        <nav className="hidden items-center gap-5 xl:flex" aria-label="Main">
          {navItems.map((n) => (
            <NavLink key={n.to} to={n.to} className={linkClass}>
              {t(n.key)}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <NavLink to={user ? '/profile/favorites' : '/favorites'} className="relative grid h-9 w-9 place-items-center rounded-full text-ink-soft hover:bg-sand hover:text-forest" title={t('nav.favorites')} aria-label={t('nav.favorites')}>
            <Heart size={18} />
            {ids.length > 0 && <span className="absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-gold px-1 text-[10px] font-bold text-paper">{ids.length}</span>}
          </NavLink>
          <LangSwitch />
          <UserMenu />
          <button type="button" className="grid h-9 w-9 place-items-center rounded-full text-ink xl:hidden" onClick={() => setOpen((v) => !v)} aria-label={t('nav.menu')} aria-expanded={open}>
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden border-t border-sand bg-milk xl:hidden" aria-label="Mobile">
            <div className="grid max-h-[75vh] overflow-y-auto px-4 py-3 sm:grid-cols-2 sm:gap-x-6">
              {mobileItems.map((n) => (
                <NavLink key={n.to} to={n.to} className={({ isActive }) => `border-b border-sand/60 py-3 font-serif text-xl ${isActive ? 'text-forest' : 'text-ink'}`}>
                  {t(n.key)}
                </NavLink>
              ))}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}

const YEAR = new Date().getFullYear()

function Footer() {
  const { t } = useLang()
  const links: { to: string; key: UiKey }[] = [{ to: '/', key: 'nav.home' }, ...navItems, { to: '/dashboard', key: 'nav.dashboard' }, { to: '/about', key: 'nav.about' }]
  return (
    <footer className="mt-24 bg-forest-dark text-milk/80">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.5fr_1fr]">
        <div>
          <p className="font-serif text-3xl text-paper">{t('brand.name')}</p>
          <p className="mt-1 text-sm uppercase tracking-[0.2em] text-gold-light">{t('brand.tagline')}</p>
          <Ornament className="mt-5 text-gold" />
          <p className="mt-5 max-w-md text-sm leading-relaxed">{t('footer.about')}</p>
          <InstallButton className="mt-6" />
        </div>
        <nav className="grid grid-cols-2 gap-2 text-sm" aria-label="Footer">
          {links.map((n) => (
            <Link key={n.to} to={n.to} className="hover:text-gold-light">
              {t(n.key)}
            </Link>
          ))}
        </nav>
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto max-w-6xl px-4 py-5 text-xs text-milk/60 sm:px-6">
          © {YEAR} {t('brand.name')} · {t('footer.note')}
        </p>
      </div>
    </footer>
  )
}

/** Общий layout всех страниц: шапка, статус сети, содержимое (Outlet), футер */
export default function Layout() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-forest focus:px-4 focus:py-2 focus:text-paper">
        Skip to content
      </a>
      <Header />
      <NetworkStatus />
      <main id="main" className="flex-1">
        {/* Ленивые страницы загружаются внутри layout — шапка остаётся на месте */}
        <Suspense fallback={<Loader page />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
      <UpdatePrompt />
    </div>
  )
}
