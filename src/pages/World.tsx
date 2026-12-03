import { MapPin } from 'lucide-react'
import { useState } from 'react'
import { Kicker, PageHeader, Reveal } from '../components/ui'
import { people, places } from '../data/extra'
import { useLang } from '../i18n/LangContext'

export default function World() {
  const { t, l } = useLang()
  const [placeId, setPlaceId] = useState(places[0].id)
  const place = places.find((p) => p.id === placeId)!

  return (
    <>
      <PageHeader kicker={t('world.kicker')} title={t('world.title')} lead={t('world.lead')} />

      {/* Люди */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <Kicker>{t('world.people')}</Kicker>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {people.map((p, i) => (
            <Reveal key={p.name.kz} delay={(i % 3) * 0.06}>
              <div className="flex h-full gap-4 rounded-2xl border border-sand bg-paper p-5">
                <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-forest font-serif text-2xl text-gold-light">
                  {l(p.name).charAt(0)}
                </span>
                <div>
                  <p className="font-serif text-xl font-semibold leading-tight">{l(p.name)}</p>
                  <p className="text-xs uppercase tracking-wider text-gold">{l(p.role)}</p>
                  <p className="mt-2 text-sm text-ink-soft">{l(p.text)}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Места — схематичная карта */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6">
        <Kicker>{t('world.places')}</Kicker>
        <p className="mt-2 text-sm text-ink-soft">{t('world.mapHint')}</p>
        <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-forest ornament-bg">
            {/* Условный рельеф */}
            <svg viewBox="0 0 400 300" className="absolute inset-0 h-full w-full" aria-hidden="true">
              <path d="M40 210 L110 140 L150 175 L200 110 L250 165 L300 120 L370 200 Z" fill="#d4ad5f" fillOpacity="0.12" />
              <path d="M0 80 C80 60 150 95 220 70 S340 40 400 60" stroke="#d4ad5f" strokeOpacity="0.35" strokeWidth="2" fill="none" />
              <text x="240" y="52" fill="#d4ad5f" fillOpacity="0.6" fontSize="11" fontFamily="Inter">Ертіс / Иртыш</text>
            </svg>
            {places.map((p) => {
              const active = p.id === placeId
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPlaceId(p.id)}
                  aria-pressed={active}
                  style={{ left: `${p.x}%`, top: `${p.y}%` }}
                  className="absolute -translate-x-1/2 -translate-y-full"
                >
                  <span className="flex flex-col items-center">
                    <span
                      className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium shadow transition ${
                        active ? 'bg-gold-light text-forest-dark' : 'bg-paper/90 text-ink'
                      }`}
                    >
                      {l(p.name)}
                    </span>
                    <MapPin size={26} className={active ? 'text-gold-light' : 'text-paper'} fill={active ? '#163828' : 'none'} />
                  </span>
                </button>
              )
            })}
          </div>
          <div className="rounded-3xl border border-sand bg-paper p-6 sm:p-8">
            <MapPin className="text-gold" />
            <p className="mt-3 font-serif text-3xl font-semibold">{l(place.name)}</p>
            <p className="mt-3 leading-relaxed text-ink-soft">{l(place.text)}</p>
          </div>
        </div>
      </section>
    </>
  )
}
