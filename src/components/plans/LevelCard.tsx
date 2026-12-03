import { Award } from 'lucide-react'
import { useLang } from '../../i18n/LangContext'
import { levelFor } from '../../services/levels'
import { ProgressBar } from '../common/ProgressBar'

/** Уровень читателя и прогресс до следующего */
export function LevelCard({ xp }: { xp: number }) {
  const { t } = useLang()
  const level = levelFor(xp)
  return (
    <div className="rounded-2xl bg-forest p-5 text-paper">
      <div className="flex items-center gap-3">
        <span className="grid h-11 w-11 place-items-center rounded-full bg-gold-light text-forest-dark">
          <Award size={22} />
        </span>
        <div>
          <p className="font-serif text-2xl">{t(level.key)}</p>
          <p className="text-sm text-milk/70">
            {xp} {t('level.xp')}
          </p>
        </div>
      </div>
      <div className="mt-4">
        <ProgressBar value={level.progress} label={t('level.xp')} tone="gold" />
        <p className="mt-2 text-xs text-milk/70">{level.next ? t('level.toNext', { n: level.toNext }) : t('level.max')}</p>
      </div>
    </div>
  )
}
