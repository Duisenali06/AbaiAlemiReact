import { Link } from 'react-router-dom'
import { useFavorites } from '../../context/FavoritesContext'
import { useWorksByIds } from '../../hooks/useWorksByIds'
import { useLang } from '../../i18n/LangContext'
import { CardSkeletons } from '../common/Loader'
import { EmptyState, ErrorState } from '../common/States'
import { WorkCard } from './WorkCard'

/** Список избранного (гость — с устройства, пользователь — из аккаунта) */
export function FavoritesList() {
  const { t } = useLang()
  const { ids, loading: favLoading, synced } = useFavorites()
  const { works, loading, error, refetch } = useWorksByIds(ids)

  return (
    <div>
      <p className="mb-6 rounded-2xl bg-sand/50 px-4 py-3 text-sm text-ink-soft">{synced ? t('fav.leadUser') : t('fav.leadGuest')}</p>
      {error ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : favLoading || loading ? (
        <CardSkeletons count={3} />
      ) : works.length === 0 ? (
        <EmptyState
          text={t('fav.empty')}
          action={
            <Link to="/works" className="rounded-full bg-forest px-5 py-2.5 text-sm text-paper hover:bg-forest-dark">
              {t('nav.works')}
            </Link>
          }
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {works.map((w) => (
            <WorkCard key={w.id} work={w} />
          ))}
        </div>
      )}
    </div>
  )
}
