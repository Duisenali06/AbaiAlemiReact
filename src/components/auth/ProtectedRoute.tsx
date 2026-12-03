import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useLang } from '../../i18n/LangContext'
import { Loader } from '../common/Loader'

/**
 * Защищённый layout-маршрут: гостя отправляет на /login,
 * запоминая, куда он хотел попасть (state.from).
 */
export default function ProtectedRoute() {
  const { user, initializing } = useAuth()
  const { t } = useLang()
  const location = useLocation()

  if (initializing) return <Loader page label={t('auth.checking')} />
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search, reason: 'auth' }} />
  return <Outlet />
}
