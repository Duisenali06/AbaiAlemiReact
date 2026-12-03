import { songs } from '../src/data/extra'
import { catalog } from './catalog'
import { poems } from './poems'
import type { Difficulty, Period, ThemeId, Work } from './types'
import { words } from './words'

/** Темы слов назидания (по содержанию каждого слова) */
const wordThemes: Record<number, ThemeId[]> = {
  1: ['morality', 'art'], 2: ['society', 'morality'], 3: ['society'], 4: ['morality'], 5: ['society'],
  6: ['society', 'knowledge'], 7: ['knowledge'], 8: ['society', 'knowledge'], 9: ['society'], 10: ['morality', 'society'],
  11: ['society', 'morality'], 12: ['faith', 'knowledge'], 13: ['faith'], 14: ['morality'], 15: ['morality'],
  16: ['faith'], 17: ['knowledge', 'morality'], 18: ['morality'], 19: ['knowledge'], 20: ['morality'],
  21: ['morality'], 22: ['society'], 23: ['society'], 24: ['society'], 25: ['knowledge', 'society'],
  26: ['society', 'morality'], 27: ['faith', 'knowledge'], 28: ['faith'], 29: ['knowledge', 'society'], 30: ['morality'],
  31: ['knowledge'], 32: ['knowledge'], 33: ['society'], 34: ['faith', 'morality'], 35: ['faith', 'morality'],
  36: ['faith', 'morality'], 37: ['morality', 'knowledge'], 38: ['faith', 'knowledge', 'morality'], 39: ['society', 'morality'], 40: ['society'],
  41: ['society'], 42: ['society', 'morality'], 43: ['knowledge'], 44: ['morality'], 45: ['faith', 'love'],
}

export function periodOf(year: number | null): Period {
  if (year === null) return 'undated'
  if (year < 1886) return 'before-1886'
  if (year <= 1890) return '1886-1890'
  if (year <= 1895) return '1891-1895'
  return '1896-1904'
}

const difficultyByMinutes = (m: number): Difficulty => (m <= 2 ? 1 : m <= 4 ? 2 : 3)
const difficultyByLines = (text: string): Difficulty => {
  const lines = text.split('\n').filter((l) => l.trim()).length
  return lines <= 8 ? 1 : lines <= 16 ? 2 : 3
}

const undatedNote = {
  kz: 'Нақты жазылған жылы көрсетілмеген. Мәтінді академиялық басылыммен салыстырыңыз.',
  ru: 'Точный год написания не указан. Сверяйте текст с академическим изданием.',
}

export function buildWorks(): Work[] {
  const fromWords: Work[] = words.map((w) => ({
    id: `word-${w.number}`,
    type: 'word',
    number: w.number,
    title: { kz: `${w.number}-сөз`, ru: `Слово ${w.number}` },
    subtitle: w.theme,
    year: null,
    period: 'undated',
    themes: wordThemes[w.number] ?? ['morality'],
    difficulty: difficultyByMinutes(w.minutes),
    minutes: w.minutes,
    popular: !!w.popular,
    hasMedia: false,
    summary: w.theme,
    text: w.original,
    simple: w.simple,
    modern: w.modern,
    question: w.question,
    note: {
      kz: 'Қара сөздер 1890–1898 жылдары жазылған.',
      ru: 'Слова назидания написаны в 1890–1898 годах.',
    },
  }))

  const songByPoem = new Map(songs.map((s) => [s.id, s]))

  const fromPoems: Work[] = poems.map((p) => {
    const song = songByPoem.get(p.id)
    return {
      id: p.id,
      type: 'poem',
      title: { kz: p.title, ru: p.title },
      year: p.year,
      period: periodOf(p.year),
      themes: p.themes,
      difficulty: difficultyByLines(p.text),
      minutes: Math.max(1, Math.round(p.text.split('\n').length / 8)),
      popular: true,
      hasMedia: !!(p.audio || song?.youtube),
      youtube: song?.youtube,
      performer: song?.performer,
      summary: p.summary,
      text: p.text,
      idea: p.idea,
      glossary: p.glossary,
    }
  })

  const fromSongs: Work[] = songs.map((s) => {
    const year = s.year ? Number(s.year) : null
    return {
      id: `song-${s.id}`,
      type: 'song',
      title: { kz: s.title, ru: s.title },
      subtitle: { kz: 'Абайдың әні', ru: 'Песня Абая' },
      year,
      period: periodOf(year),
      themes: ['love', 'art'],
      difficulty: 1,
      minutes: 4,
      popular: true,
      hasMedia: !!s.youtube,
      youtube: s.youtube,
      performer: s.performer,
      summary: s.about,
      history: s.history,
    }
  })

  const fromCatalog: Work[] = catalog.map((c) => ({
    id: c.id,
    type: c.type,
    title: { kz: c.title, ru: c.titleRu ? `${c.title} (${c.titleRu})` : c.title },
    subtitle: c.translatedFrom
      ? { kz: `${c.translatedFrom.author.kz} — аударма`, ru: `Перевод: ${c.translatedFrom.author.ru}` }
      : undefined,
    year: c.year,
    period: periodOf(c.year),
    themes: c.themes,
    difficulty: c.difficulty,
    minutes: c.minutes,
    popular: !!c.popular,
    hasMedia: false,
    summary: c.summary,
    translatedFrom: c.translatedFrom,
    note: c.year === null ? undatedNote : undefined,
  }))

  const all = [...fromWords, ...fromPoems, ...fromSongs, ...fromCatalog]
  const ids = new Set<string>()
  for (const w of all) {
    if (ids.has(w.id)) throw new Error(`Duplicate work id: ${w.id}`)
    ids.add(w.id)
  }
  return all
}
