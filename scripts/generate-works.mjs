/**
 * Собирает контент из content/*.ts в «базу данных» api/_data/works.js,
 * которую читают серверные функции Vercel (/api/works, /api/stats).
 * Запуск: npm run generate:data
 */
import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

const root = fileURLToPath(new URL('..', import.meta.url))
const server = await createServer({ root, configFile: false, appType: 'custom', server: { middlewareMode: true }, logLevel: 'error' })
try {
  const { buildWorks } = await server.ssrLoadModule('/content/build.ts')
  const works = buildWorks()
  const header = `// Сгенерировано scripts/generate-works.mjs — не редактируйте вручную, правьте content/*.ts\n`
  writeFileSync(new URL('../api/_data/works.js', import.meta.url), `${header}export const works = ${JSON.stringify(works, null, 1)}\n`)
  const byType = works.reduce((acc, w) => ((acc[w.type] = (acc[w.type] ?? 0) + 1), acc), {})
  console.log(`✓ ${works.length} works written to api/_data/works.js`, byType)
} finally {
  await server.close()
}
