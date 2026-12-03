import { Music2, Pause, Play, SkipBack, SkipForward } from 'lucide-react'
import { useRef, useState } from 'react'
import { Kicker, PageHeader, Reveal } from '../components/ui'
import { songs, type Song } from '../data/extra'
import { useLang } from '../i18n/LangContext'

function formatTime(sec: number) {
  if (!Number.isFinite(sec)) return '0:00'
  const m = Math.floor(sec / 60)
  const s = Math.floor(sec % 60)
  return `${m}:${String(s).padStart(2, '0')}`
}

/** Плеер для локального файла (public/audio/...) */
function AudioPlayer({ song, onEnded }: { song: Song; onEnded: () => void }) {
  const ref = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useState(false)
  const [time, setTime] = useState(0)
  const [duration, setDuration] = useState(0)

  const toggle = () => {
    const el = ref.current
    if (!el) return
    if (el.paused) void el.play()
    else el.pause()
  }

  return (
    <div className="flex w-full flex-col items-center">
      <div className={`grid h-40 w-40 place-items-center rounded-full border-8 border-forest bg-ink ${playing ? 'animate-spin [animation-duration:6s]' : ''}`}>
        <span className="grid h-14 w-14 place-items-center rounded-full bg-gold-light text-forest-dark">
          <Music2 size={22} />
        </span>
      </div>
      <audio
        ref={ref}
        src={song.audio}
        autoPlay
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onEnded={onEnded}
      />
      <input
        type="range"
        min={0}
        max={duration || 0}
        step={0.1}
        value={time}
        onChange={(e) => {
          if (ref.current) ref.current.currentTime = Number(e.target.value)
        }}
        className="mt-8 w-full accent-gold-light"
        aria-label="progress"
      />
      <div className="mt-1 flex w-full justify-between text-xs text-milk/60">
        <span>{formatTime(time)}</span>
        <span>{formatTime(duration)}</span>
      </div>
      <button
        type="button"
        onClick={toggle}
        className="mt-4 grid h-14 w-14 place-items-center rounded-full bg-gold-light text-forest-dark transition hover:bg-gold"
        aria-label={playing ? 'pause' : 'play'}
      >
        {playing ? <Pause size={22} /> : <Play size={22} />}
      </button>
    </div>
  )
}

export default function Music() {
  const { t, l } = useLang()
  const [index, setIndex] = useState(0)
  const [started, setStarted] = useState(false)
  // started = пользователь уже нажал «Слушать»; дальше при смене песни она запускается сразу
  const song = songs[index]

  const select = (i: number) => setIndex((i + songs.length) % songs.length)

  return (
    <>
      <PageHeader kicker={t('music.kicker')} title={t('music.title')} lead={t('music.lead')} />

      <section className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1fr_1.2fr]">
        {/* Плейлист */}
        <ol className="space-y-3">
          {songs.map((s, i) => (
            <li key={s.id}>
              <button
                type="button"
                onClick={() => {
                  select(i)
                  setStarted(true)
                }}
                aria-pressed={i === index}
                className={`flex w-full items-center gap-4 rounded-2xl border p-4 text-left transition ${
                  i === index ? 'border-forest bg-paper shadow-md' : 'border-sand bg-paper/60 hover:border-gold/60'
                }`}
              >
                <span className="font-serif text-2xl text-gold">{String(i + 1).padStart(2, '0')}</span>
                <span className="flex-1">
                  <span className="block font-serif text-xl font-semibold">{s.title}</span>
                  <span className="block text-sm text-ink-soft">{l(s.about)}</span>
                </span>
                {i === index && started ? (
                  <span className="flex h-5 items-end gap-0.5" aria-hidden="true">
                    {[0, 1, 2].map((b) => (
                      <span key={b} className="w-1 animate-pulse rounded bg-forest" style={{ height: `${8 + b * 5}px`, animationDelay: `${b * 0.2}s` }} />
                    ))}
                  </span>
                ) : (
                  <Play size={18} className="text-ink-soft" />
                )}
              </button>
            </li>
          ))}
        </ol>

        {/* Плеер */}
        <Reveal>
          <div className="sticky top-24 overflow-hidden rounded-3xl bg-forest-dark text-paper shadow-xl">
            <div className="ornament-bg flex flex-col items-center px-6 py-10 text-center sm:px-8">
              {song.audio ? (
                <AudioPlayer key={song.id} song={song} onEnded={() => select(index + 1)} />
              ) : song.youtube && started ? (
                <div className="aspect-video w-full overflow-hidden rounded-2xl bg-black shadow-lg">
                  <iframe
                    key={song.youtube}
                    className="h-full w-full"
                    src={`https://www.youtube-nocookie.com/embed/${song.youtube}?autoplay=1&rel=0`}
                    title={song.title}
                    allow="autoplay; encrypted-media; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setStarted(true)}
                  disabled={!song.youtube}
                  className="group relative aspect-video w-full overflow-hidden rounded-2xl bg-black shadow-lg disabled:cursor-not-allowed"
                  aria-label={t('music.play')}
                >
                  {song.youtube && (
                    <img
                      src={`https://i.ytimg.com/vi/${song.youtube}/hqdefault.jpg`}
                      alt=""
                      className="h-full w-full object-cover opacity-70 transition group-hover:opacity-90"
                    />
                  )}
                  <span className="absolute inset-0 grid place-items-center">
                    <span className="inline-flex items-center gap-2 rounded-full bg-gold-light px-6 py-3 font-medium text-forest-dark shadow-lg transition group-hover:scale-105">
                      <Play size={18} /> {t('music.play')}
                    </span>
                  </span>
                </button>
              )}

              <p className="mt-6 font-serif text-3xl">{song.title}</p>
              <p className="text-sm text-milk/70">
                {t('music.composer')}: Абай Құнанбайұлы{song.year ? ` · ${song.year}` : ''}
              </p>
              {song.performer && !song.audio && (
                <p className="mt-1 text-xs text-milk/50">
                  {t('music.performer')}: {song.performer}
                </p>
              )}

              <div className="mt-5 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => select(index - 1)}
                  className="grid h-10 w-10 place-items-center rounded-full border border-white/20 hover:bg-white/10"
                  aria-label={t('music.prev')}
                  title={t('music.prev')}
                >
                  <SkipBack size={18} />
                </button>
                <button
                  type="button"
                  onClick={() => select(index + 1)}
                  className="grid h-10 w-10 place-items-center rounded-full border border-white/20 hover:bg-white/10"
                  aria-label={t('music.next')}
                  title={t('music.next')}
                >
                  <SkipForward size={18} />
                </button>
              </div>
            </div>
            <div className="bg-paper p-6 text-ink sm:p-8">
              <Kicker>{t('music.history')}</Kicker>
              <p className="mt-3 leading-relaxed text-ink-soft">{l(song.history)}</p>
              {!song.audio && <p className="mt-4 text-xs text-ink-soft/70">{t('music.noAudio')}</p>}
            </div>
          </div>
        </Reveal>
      </section>
    </>
  )
}
