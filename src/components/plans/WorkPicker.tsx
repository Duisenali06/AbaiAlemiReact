import { Check, Plus } from 'lucide-react'
import { useState } from 'react'
import { useDebounce } from '../../hooks/useDebounce'
import { useWorks } from '../../hooks/useWorks'
import { useLang } from '../../i18n/LangContext'
import { DEFAULT_QUERY } from '../../services/worksService'
import type { WorkSummary } from '../../types/models'
import { Button } from '../common/FormField'
import { Loader } from '../common/Loader'
import { ErrorState } from '../common/States'
import { SearchBox } from '../works/SearchBox'

/** Поиск по API и добавление произведений в план */
export function WorkPicker({ inPlan, onAdd }: { inPlan: string[]; onAdd: (work: WorkSummary) => Promise<void> }) {
  const { t, l } = useLang()
  const [text, setText] = useState('')
  const q = useDebounce(text.trim(), 400)
  const { data, loading, error, refetch } = useWorks({ ...DEFAULT_QUERY, q, limit: 6 })
  const [busy, setBusy] = useState<string | null>(null)

  return (
    <div>
      <SearchBox value={text} onChange={setText} placeholder={t('plan.searchToAdd')} busy={text.trim() !== q} />
      <div className="mt-4">
        {error ? (
          <ErrorState error={error} onRetry={refetch} />
        ) : loading || !data ? (
          <Loader />
        ) : data.data.length === 0 ? (
          <p className="py-6 text-center text-sm text-ink-soft">{t('works.empty')}</p>
        ) : (
          <ul className="divide-y divide-sand rounded-2xl border border-sand bg-paper">
            {data.data.map((w) => {
              const added = inPlan.includes(w.id)
              return (
                <li key={w.id} className="flex items-center justify-between gap-3 px-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate font-serif text-lg font-semibold">{l(w.title)}</p>
                    <p className="text-xs text-ink-soft">
                      {t(`type.${w.type}`)} · {w.minutes} {t('common.minutes')} · {t(`difficulty.${w.difficulty}`)}
                    </p>
                  </div>
                  {added ? (
                    <span className="inline-flex shrink-0 items-center gap-1 text-sm text-forest">
                      <Check size={16} /> {t('plan.added')}
                    </span>
                  ) : (
                    <Button
                      variant="secondary"
                      loading={busy === w.id}
                      onClick={async () => {
                        setBusy(w.id)
                        await onAdd(w).finally(() => setBusy(null))
                      }}
                    >
                      <Plus size={16} /> {t('plan.add')}
                    </Button>
                  )}
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </div>
  )
}
