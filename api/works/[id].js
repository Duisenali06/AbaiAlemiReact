import { getWorkById, send } from '../_lib/works.js'

/** GET /api/works/:id */
export default function handler(req, res) {
  const url = new URL(req.url, 'http://localhost')
  const id = url.pathname.split('/').filter(Boolean).pop()
  send(res, () => getWorkById(id), { maxAge: 300 })
}
