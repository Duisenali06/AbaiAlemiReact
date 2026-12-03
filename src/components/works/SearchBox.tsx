import { Search, X } from 'lucide-react'

/** Поле поиска (значение и debounce контролирует страница) */
export function SearchBox({ value, onChange, placeholder, busy }: { value: string; onChange: (v: string) => void; placeholder: string; busy?: boolean }) {
  return (
    <label className="relative block w-full">
      <span className="sr-only">{placeholder}</span>
      <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-soft" size={18} />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-full border border-sand bg-paper py-3 pl-11 pr-11 outline-none transition focus:border-forest focus:ring-2 focus:ring-forest/15"
      />
      {busy ? (
        <span className="absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin rounded-full border-2 border-sand border-t-forest" />
      ) : (
        value && (
          <button type="button" onClick={() => onChange('')} className="absolute right-3 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full text-ink-soft hover:bg-sand" aria-label="clear">
            <X size={14} />
          </button>
        )
      )}
    </label>
  )
}
