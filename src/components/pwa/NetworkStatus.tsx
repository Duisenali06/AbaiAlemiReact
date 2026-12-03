import { AnimatePresence, motion } from 'framer-motion'
import { Wifi, WifiOff } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useOnlineStatus } from '../../hooks/useOnlineStatus'
import { useLang } from '../../i18n/LangContext'

/** Индикатор онлайн/офлайн: постоянная плашка без сети и короткое «соединение восстановлено» */
export function NetworkStatus() {
  const online = useOnlineStatus()
  const { t } = useLang()
  const [showBack, setShowBack] = useState(false)
  const wasOffline = useRef(!online)

  useEffect(() => {
    if (!online) {
      wasOffline.current = true
      return
    }
    if (wasOffline.current) {
      wasOffline.current = false
      setShowBack(true)
      const timer = setTimeout(() => setShowBack(false), 3000)
      return () => clearTimeout(timer)
    }
  }, [online])

  return (
    <AnimatePresence>
      {!online ? (
        <motion.div key="off" initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden bg-ink text-paper" role="status">
          <p className="mx-auto flex max-w-6xl items-center gap-2 px-4 py-2 text-sm sm:px-6">
            <WifiOff size={16} className="text-gold-light" /> {t('net.offline')}
          </p>
        </motion.div>
      ) : (
        showBack && (
          <motion.div key="on" initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden bg-forest text-paper" role="status">
            <p className="mx-auto flex max-w-6xl items-center gap-2 px-4 py-2 text-sm sm:px-6">
              <Wifi size={16} className="text-gold-light" /> {t('net.online')}
            </p>
          </motion.div>
        )
      )}
    </AnimatePresence>
  )
}
