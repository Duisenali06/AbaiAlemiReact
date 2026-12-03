import { FavoritesList } from '../components/works/FavoritesList'
import { PageHeader } from '../components/ui'
import { useLang } from '../i18n/LangContext'

export default function Favorites() {
  const { t } = useLang()
  return (
    <>
      <PageHeader kicker={t('nav.favorites')} title={t('fav.title')} />
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <FavoritesList />
      </section>
    </>
  )
}
