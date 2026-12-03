import { Download } from 'lucide-react'
import { useInstallPrompt } from '../../hooks/useInstallPrompt'
import { useLang } from '../../i18n/LangContext'

export function InstallButton({ className = '' }: { className?: string }) {
  const { canInstall, install } = useInstallPrompt()
  const { t } = useLang()
  if (!canInstall) return null
  return (
    <button type="button" onClick={() => void install()} className={`inline-flex items-center gap-2 rounded-full bg-gold-light px-4 py-2 text-sm font-medium text-forest-dark hover:bg-gold ${className}`}>
      <Download size={16} /> {t('pwa.install')}
    </button>
  )
}
