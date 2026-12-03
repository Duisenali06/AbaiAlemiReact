import { useState } from 'react'

export type BarItem = { key: string; label: string; value: number; to?: string }

/**
 * Горизонтальные столбцы (одна серия → один цвет, легенда не нужна).
 * Подписи и значения — текстом, клик по строке ведёт к отфильтрованному каталогу,
 * при наведении показывается доля от общего.
 */
export function BarList({ items, onSelect, emptyText }: { items: BarItem[]; onSelect?: (item: BarItem) => void; emptyText: string }) {
  const [hover, setHover] = useState<string | null>(null)
  const max = Math.max(1, ...items.map((i) => i.value))
  const total = items.reduce((s, i) => s + i.value, 0)
  const sorted = [...items].sort((a, b) => b.value - a.value)

  if (total === 0) return <p className="py-8 text-center text-sm text-ink-soft">{emptyText}</p>

  return (
    <ul className="space-y-1" role="list">
      {sorted.map((item) => {
        const pct = Math.round((item.value / total) * 100)
        const active = hover === item.key
        return (
          <li key={item.key}>
            <button
              type="button"
              onClick={() => onSelect?.(item)}
              onMouseEnter={() => setHover(item.key)}
              onMouseLeave={() => setHover(null)}
              onFocus={() => setHover(item.key)}
              onBlur={() => setHover(null)}
              disabled={!onSelect}
              aria-label={`${item.label}: ${item.value} (${pct}%)`}
              className={`grid w-full grid-cols-[minmax(7rem,10rem)_1fr_auto] items-center gap-3 rounded-xl px-2 py-2 text-left text-sm transition ${active ? 'bg-sand/60' : ''} disabled:cursor-default`}
            >
              <span className="truncate text-ink">{item.label}</span>
              <span className="relative h-3 rounded-r bg-sand/40">
                <span className="absolute inset-y-0 left-0 rounded-r bg-forest transition-all duration-700" style={{ width: `${(item.value / max) * 100}%`, borderRadius: '0 4px 4px 0' }} />
              </span>
              <span className="w-16 text-right tabular-nums text-ink">
                {item.value}
                <span className={`ml-1 text-xs text-ink-soft transition-opacity ${active ? 'opacity-100' : 'opacity-0'}`}>{pct}%</span>
              </span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}
