import { RefreshCw, X } from 'lucide-react'
import { useRegisterSW } from 'virtual:pwa-register/react'
import { useLang } from '../../i18n/LangContext'

/**
 * Регистрация Service Worker.
 * Когда выходит новая версия сайта, SW ждёт (registerType: 'prompt'),
 * а пользователь сам нажимает «Обновить» — старый кэш заменяется новым.
 */
export function UpdatePrompt() {
  const { t } = useLang()
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    offlineReady: [offlineReady, setOfflineReady],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(_url, registration) {
      // проверяем обновления раз в час, пока вкладка открыта
      if (registration) setInterval(() => void registration.update(), 60 * 60 * 1000)
    },
  })

  if (!needRefresh && !offlineReady) return null

  const close = () => {
    setNeedRefresh(false)
    setOfflineReady(false)
  }

  return (
    <div className="fixed bottom-4 right-4 z-[55] max-w-sm rounded-2xl border border-sand bg-paper p-4 shadow-xl" role="alert">
      <div className="flex items-start gap-3">
        <p className="flex-1 text-sm font-medium">{needRefresh ? t('pwa.update') : t('pwa.offlineReady')}</p>
        <button type="button" onClick={close} aria-label={t('common.close')} className="text-ink-soft hover:text-ink">
          <X size={16} />
        </button>
      </div>
      {needRefresh && (
        <button type="button" onClick={() => void updateServiceWorker(true)} className="mt-3 inline-flex items-center gap-2 rounded-full bg-forest px-4 py-2 text-sm text-paper hover:bg-forest-dark">
          <RefreshCw size={14} /> {t('pwa.reload')}
        </button>
      )}
    </div>
  )
}
