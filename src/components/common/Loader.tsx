import { useLang } from '../../i18n/LangContext'

/** Индикатор загрузки. `page` — по центру страницы (для Suspense и первой загрузки) */
export function Loader({ page = false, label }: { page?: boolean; label?: string }) {
  const { t } = useLang()
  return (
    <div className={`flex flex-col items-center justify-center gap-3 text-ink-soft ${page ? 'min-h-[50vh]' : 'py-12'}`} role="status" aria-live="polite">
      <span className="h-10 w-10 animate-spin rounded-full border-4 border-sand border-t-forest" />
      <span className="text-sm">{label ?? t('common.loading')}</span>
    </div>
  )
}

/** Скелетон карточек для списка */
export function CardSkeletons({ count = 6 }: { count?: number }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="h-52 animate-pulse rounded-2xl border border-sand bg-paper p-6">
          <div className="h-3 w-1/3 rounded bg-sand" />
          <div className="mt-4 h-6 w-3/4 rounded bg-sand" />
          <div className="mt-4 h-3 w-full rounded bg-sand/70" />
          <div className="mt-2 h-3 w-5/6 rounded bg-sand/70" />
        </div>
      ))}
    </div>
  )
}
