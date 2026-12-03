import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { storage, StorageKeys } from '../services/storage'
import { ui, type UiKey } from './ui'

export type Lang = 'kz' | 'ru'

/** Локализованная строка: каждое поле контента хранится на двух языках */
export type L = { kz: string; ru: string }

export type Vars = Record<string, string | number>

type LangContextValue = {
  lang: Lang
  setLang: (lang: Lang) => void
  /** Перевод строки интерфейса по ключу; {name} в строке заменяется значением из vars */
  t: (key: UiKey, vars?: Vars) => string
  /** Выбор нужного языка из локализованного объекта */
  l: (value: L | undefined) => string
}

const LangContext = createContext<LangContextValue | null>(null)

function readInitialLang(): Lang {
  const saved = storage.get<string>(StorageKeys.lang, 'kz')
  return saved === 'ru' ? 'ru' : 'kz'
}

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(readInitialLang)

  useEffect(() => {
    document.documentElement.lang = lang === 'kz' ? 'kk' : 'ru'
    storage.set(StorageKeys.lang, lang)
  }, [lang])

  const t = useCallback(
    (key: UiKey, vars?: Vars) => {
      const text: string = ui[key]?.[lang] ?? key
      return vars ? text.replace(/\{(\w+)\}/g, (_, name: string) => String(vars[name] ?? `{${name}}`)) : text
    },
    [lang],
  )
  const l = useCallback((value: L | undefined) => (value ? value[lang] : ''), [lang])

  // useMemo: потребители контекста не перерисовываются, пока язык не изменился
  const value = useMemo(() => ({ lang, setLang, t, l }), [lang, t, l])
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useLang() {
  const ctx = useContext(LangContext)
  if (!ctx) throw new Error('useLang must be used inside <LangProvider>')
  return ctx
}
