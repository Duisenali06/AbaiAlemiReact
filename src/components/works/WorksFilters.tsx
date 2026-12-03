import { RotateCcw, SlidersHorizontal } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { DIFFICULTIES, MINUTE_LIMITS, PERIODS, THEMES, WORK_TYPES } from '../../constants/catalog'
import { useLang } from '../../i18n/LangContext'
import type { UiKey } from '../../i18n/ui'
import type { WorksQuery } from '../../types/models'

type Props = {
  query: WorksQuery
  activeCount: number
  onChange: (patch: Partial<WorksQuery>) => void
  onReset: () => void
}

function toggle<T>(list: T[], value: T): T[] {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value]
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`rounded-full px-3.5 py-1.5 text-sm transition ${active ? 'bg-forest text-paper' : 'border border-sand bg-paper text-ink-soft hover:border-forest hover:text-forest'}`}
    >
      {children}
    </button>
  )
}

function Group({ label, children }: { label: string; children: ReactNode }) {
  return (
    <fieldset>
      <legend className="mb-2 text-xs font-semibold uppercase tracking-[0.15em] text-gold">{label}</legend>
      <div className="flex flex-wrap gap-2">{children}</div>
    </fieldset>
  )
}

/** Панель фильтров. Каждый клик сразу меняет URL → запрос на сервер */
export function WorksFilters({ query, activeCount, onChange, onReset }: Props) {
  const { t } = useLang()
  const [open, setOpen] = useState(activeCount > 0)

  return (
    <div className="rounded-3xl border border-sand bg-paper/70 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className="inline-flex items-center gap-2 font-medium text-ink hover:text-forest">
          <SlidersHorizontal size={18} /> {t('works.filters')}
          {activeCount > 0 && <span className="grid h-6 min-w-6 place-items-center rounded-full bg-gold px-1.5 text-xs text-paper">{activeCount}</span>}
        </button>
        {activeCount > 0 && (
          <button type="button" onClick={onReset} className="inline-flex items-center gap-1.5 text-sm text-ink-soft hover:text-forest">
            <RotateCcw size={14} /> {t('filter.reset')}
          </button>
        )}
      </div>

      {open && (
        <div className="mt-5 grid gap-6 lg:grid-cols-2">
          <Group label={t('filter.type')}>
            {WORK_TYPES.map((v) => (
              <Chip key={v} active={query.type.includes(v)} onClick={() => onChange({ type: toggle(query.type, v) })}>
                {t(`type.${v}`)}
              </Chip>
            ))}
          </Group>
          <Group label={t('filter.theme')}>
            {THEMES.map((v) => (
              <Chip key={v} active={query.theme.includes(v)} onClick={() => onChange({ theme: toggle(query.theme, v) })}>
                {t(`theme.${v}`)}
              </Chip>
            ))}
          </Group>
          <Group label={t('filter.period')}>
            {PERIODS.map((v) => (
              <Chip key={v} active={query.period.includes(v)} onClick={() => onChange({ period: toggle(query.period, v) })}>
                {t(`period.${v}` as UiKey)}
              </Chip>
            ))}
          </Group>
          <Group label={t('filter.difficulty')}>
            {DIFFICULTIES.map((v) => (
              <Chip key={v} active={query.difficulty.includes(v)} onClick={() => onChange({ difficulty: toggle(query.difficulty, v) })}>
                {t(`difficulty.${v}`)}
              </Chip>
            ))}
          </Group>
          <Group label={t('filter.maxMinutes')}>
            <Chip active={query.maxMinutes === null} onClick={() => onChange({ maxMinutes: null })}>
              {t('filter.any')}
            </Chip>
            {MINUTE_LIMITS.map((v) => (
              <Chip key={v} active={query.maxMinutes === v} onClick={() => onChange({ maxMinutes: v })}>
                {t('filter.upTo', { n: v })}
              </Chip>
            ))}
          </Group>
          <fieldset className="flex flex-wrap items-end gap-5">
            <legend className="sr-only">{t('works.filters')}</legend>
            <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-ink">
              <input type="checkbox" className="h-4 w-4 accent-forest" checked={query.media} onChange={(e) => onChange({ media: e.target.checked })} />
              {t('filter.media')}
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-ink">
              <input type="checkbox" className="h-4 w-4 accent-forest" checked={query.popular} onChange={(e) => onChange({ popular: e.target.checked })} />
              {t('filter.popular')}
            </label>
          </fieldset>
        </div>
      )}
    </div>
  )
}
