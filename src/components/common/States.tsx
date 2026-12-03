import { AlertTriangle, Inbox, RotateCcw, SearchX } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { useLang } from '../../i18n/LangContext'
import { ApiError } from '../../services/apiClient'
import { authErrorKey } from '../../services/authService'

/**
 * Единый компонент ошибки.
 * - нет сети и данных нет в кэше → переход на отдельную офлайн-страницу;
 * - 404 / неверный id → «не найдено»;
 * - остальное → сообщение и кнопка «Повторить».
 */
export function ErrorState({ error, onRetry, notFoundTitle }: { error: unknown; onRetry?: () => void; notFoundTitle?: string }) {
  const { t } = useLang()
  const location = useLocation()

  if (error instanceof ApiError && error.offline) {
    return <Navigate to="/offline" replace state={{ from: location.pathname + location.search }} />
  }
  if (error instanceof ApiError && (error.status === 404 || error.status === 400)) {
    return (
      <div className="mx-auto max-w-lg py-16 text-center">
        <SearchX className="mx-auto text-gold" size={40} />
        <h2 className="mt-4 font-serif text-3xl">{notFoundTitle ?? t('notFound.title')}</h2>
        <p className="mt-2 text-ink-soft">{t('common.notFoundId')}</p>
        <Link to="/works" className="mt-6 inline-block rounded-full bg-forest px-6 py-3 text-paper hover:bg-forest-dark">
          {t('work.toCatalog')}
        </Link>
      </div>
    )
  }
  const message = error instanceof ApiError ? t('err.network') : t(authErrorKey(error))
  return (
    <div className="mx-auto my-8 max-w-lg rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-red-900" role="alert">
      <AlertTriangle className="mx-auto" size={32} />
      <p className="mt-3 font-semibold">{t('common.error')}</p>
      <p className="mt-1 text-sm">{message}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="mt-4 inline-flex items-center gap-2 rounded-full bg-red-900 px-5 py-2 text-sm text-white hover:bg-red-800">
          <RotateCcw size={16} /> {t('common.retry')}
        </button>
      )}
    </div>
  )
}

export function EmptyState({ text, action }: { text: string; action?: ReactNode }) {
  return (
    <div className="rounded-3xl border border-dashed border-sand bg-paper p-10 text-center text-ink-soft">
      <Inbox className="mx-auto text-gold" size={36} strokeWidth={1.5} />
      <p className="mt-3">{text}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}
