import { useEffect, useState } from 'react'

/** Возвращает значение, которое обновляется только через `delay` мс после последнего изменения */
export function useDebounce<T>(value: T, delay = 400): T {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(timer) // новое значение отменяет предыдущий таймер
  }, [value, delay])
  return debounced
}
