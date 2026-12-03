import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useLang } from '../../i18n/LangContext'

/** Пагинация: номера страниц с многоточием */
export function Pagination({ page, totalPages, onChange }: { page: number; totalPages: number; onChange: (page: number) => void }) {
  const { t } = useLang()
  if (totalPages <= 1) return null

  const pages: (number | '…')[] = []
  for (let p = 1; p <= totalPages; p++) {
    if (p === 1 || p === totalPages || Math.abs(p - page) <= 1) pages.push(p)
    else if (pages[pages.length - 1] !== '…') pages.push('…')
  }

  const btn = 'grid h-10 min-w-10 place-items-center rounded-full px-3 text-sm transition'
  return (
    <nav className="mt-10 flex flex-wrap items-center justify-center gap-1.5" aria-label={t('pager.page', { page, total: totalPages })}>
      <button type="button" className={`${btn} border border-sand bg-paper hover:border-forest disabled:opacity-40`} disabled={page <= 1} onClick={() => onChange(page - 1)} aria-label={t('pager.prev')}>
        <ChevronLeft size={18} />
      </button>
      {pages.map((p, i) =>
        p === '…' ? (
          <span key={`gap${i}`} className="px-1 text-ink-soft">…</span>
        ) : (
          <button
            key={p}
            type="button"
            onClick={() => onChange(p)}
            aria-current={p === page ? 'page' : undefined}
            className={`${btn} ${p === page ? 'bg-forest text-paper' : 'border border-sand bg-paper hover:border-forest'}`}
          >
            {p}
          </button>
        ),
      )}
      <button type="button" className={`${btn} border border-sand bg-paper hover:border-forest disabled:opacity-40`} disabled={page >= totalPages} onClick={() => onChange(page + 1)} aria-label={t('pager.next')}>
        <ChevronRight size={18} />
      </button>
    </nav>
  )
}
