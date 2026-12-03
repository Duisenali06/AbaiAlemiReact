/** Полоса прогресса с доступной подписью */
export function ProgressBar({ value, label, tone = 'forest' }: { value: number; label: string; tone?: 'forest' | 'gold' }) {
  const v = Math.max(0, Math.min(100, value))
  return (
    <div className="h-2 overflow-hidden rounded-full bg-sand" role="progressbar" aria-valuenow={v} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
      <div className={`h-full rounded-full transition-all duration-700 ${tone === 'gold' ? 'bg-gold' : 'bg-forest'}`} style={{ width: `${v}%` }} />
    </div>
  )
}
