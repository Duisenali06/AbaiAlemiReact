import { queryWorks, send } from '../_lib/works.js'

/** GET /api/works?q=&type=&theme=&period=&difficulty=&maxMinutes=&media=&popular=&sort=&order=&page=&limit= */
export default function handler(req, res) {
  const url = new URL(req.url, 'http://localhost')
  send(res, () => queryWorks(url.searchParams))
}
