import { Navigate, useParams } from 'react-router-dom'

/** Старые адреса /poems/:id и /words/:num ведут на единый каталог /works/:id */
export default function LegacyRedirect({ kind }: { kind: 'poem' | 'word' }) {
  const { id } = useParams()
  return <Navigate to={kind === 'word' ? `/works/word-${id}` : `/works/${id}`} replace />
}
