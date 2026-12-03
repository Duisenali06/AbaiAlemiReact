import { Link } from 'react-router-dom'
import { Ornament } from '../components/ui'
import { useLang } from '../i18n/LangContext'

export default function NotFound() {
  const { t } = useLang()
  return (
    <section className="mx-auto max-w-xl px-4 py-28 text-center">
      <p className="font-serif text-8xl text-gold">404</p>
      <Ornament className="mx-auto mt-4 text-gold" />
      <h1 className="mt-6 font-serif text-4xl">{t('notFound.title')}</h1>
      <Link to="/" className="mt-8 inline-block rounded-full bg-forest px-6 py-3 text-paper hover:bg-forest-dark">
        {t('nav.home')}
      </Link>
    </section>
  )
}
