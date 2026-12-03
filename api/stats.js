import { getStats, send } from './_lib/works.js'

/** GET /api/stats — агрегаты каталога для Dashboard */
export default function handler(req, res) {
  send(res, () => getStats(), { maxAge: 300 })
}
