import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

/** Карточка-показатель: крупное число + подпись + пояснение. С `to` — ведёт к записям */
export function StatCard({ icon, label, value, sub, to }: { icon: ReactNode; label: string; value: ReactNode; sub?: string; to?: string }) {
  const body = (
    <>
      <div className="flex items-center justify-between text-gold">{icon}</div>
      <p className="mt-4 font-serif text-4xl font-semibold leading-none text-ink sm:text-5xl">{value}</p>
      <p className="mt-2 text-sm font-medium text-ink">{label}</p>
      {sub && <p className="mt-0.5 text-xs text-ink-soft">{sub}</p>}
    </>
  )
  const cls = 'block rounded-2xl border border-sand bg-paper p-5 shadow-sm'
  return to ? (
    <Link to={to} className={`${cls} transition hover:-translate-y-0.5 hover:border-gold/60 hover:shadow-md`}>
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  )
}
