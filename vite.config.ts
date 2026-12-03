import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { defineConfig, type Plugin } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

type ApiModule = { handleApiRequest: (req: IncomingMessage, res: ServerResponse) => void }

/**
 * Локально (npm run dev / npm run preview) отвечает на /api/* тем же кодом,
 * что и серверные функции Vercel в продакшене (api/_lib/works.js).
 */
function localApi(): Plugin {
  const loadForPreview = (): Promise<ApiModule> => import(/* @vite-ignore */ pathToFileURL(resolve('api/_lib/works.js')).href)
  return {
    name: 'local-api',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url?.startsWith('/api/')) return next()
        const mod = (await server.ssrLoadModule('/api/_lib/works.js')) as ApiModule
        mod.handleApiRequest(req, res)
      })
    },
    configurePreviewServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url?.startsWith('/api/')) return next()
        ;(await loadForPreview()).handleApiRequest(req, res)
      })
    },
  }
}

const DAY = 24 * 60 * 60

export default defineConfig({
  build: {
    chunkSizeWarningLimit: 700,
    // крупные библиотеки — в отдельные чанки: лучше кэшируются и грузятся параллельно
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'firebase', test: /node_modules[\\/](firebase|@firebase)[\\/]/ },
            { name: 'react-vendor', test: /node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler)[\\/]/ },
            { name: 'motion', test: /node_modules[\\/](framer-motion|motion-dom|motion-utils)[\\/]/ },
          ],
        },
      },
    },
  },
  plugins: [
    react(),
    tailwindcss(),
    localApi(),
    VitePWA({
      // новая версия SW ждёт, пока пользователь нажмёт «Обновить» (UpdatePrompt)
      registerType: 'prompt',
      includeAssets: ['favicon.svg', 'apple-touch-icon-180x180.png'],
      manifest: {
        name: 'Абай әлемі — Мир Абая',
        short_name: 'Абай әлемі',
        description: 'Абай шығармалары, оқу марафоны және ойлар күнделігі — қазақ және орыс тілдерінде.',
        lang: 'kk',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        orientation: 'any',
        background_color: '#f7f1e6',
        theme_color: '#1f4d3a',
        categories: ['education', 'books'],
        icons: [
          { src: 'pwa-64x64.png', sizes: '64x64', type: 'image/png' },
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: 'maskable-icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
        shortcuts: [
          { name: 'Шығармалар', url: '/works', icons: [{ src: 'pwa-192x192.png', sizes: '192x192' }] },
          { name: 'Оқу жоспарлары', url: '/plans', icons: [{ src: 'pwa-192x192.png', sizes: '192x192' }] },
        ],
      },
      workbox: {
        // App shell: HTML, JS-чанки всех страниц, CSS, иконки — precache
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2,webmanifest}'],
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [/^\/api\//],
        cleanupOutdatedCaches: true,
        runtimeCaching: [
          {
            // Список и статистика: сначала сеть (свежие данные), без сети — из кэша
            urlPattern: ({ url }) => url.pathname === '/api/works' || url.pathname === '/api/stats',
            handler: 'NetworkFirst',
            options: {
              cacheName: 'api-lists',
              networkTimeoutSeconds: 4,
              expiration: { maxEntries: 120, maxAgeSeconds: DAY },
              cacheableResponse: { statuses: [200] },
            },
          },
          {
            // Детали произведения почти не меняются: мгновенно из кэша, обновление в фоне
            urlPattern: ({ url }) => url.pathname.startsWith('/api/works/'),
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'api-work-details',
              expiration: { maxEntries: 200, maxAgeSeconds: 7 * DAY },
              cacheableResponse: { statuses: [200] },
            },
          },
          {
            urlPattern: ({ url }) => url.origin === 'https://fonts.googleapis.com',
            handler: 'StaleWhileRevalidate',
            options: { cacheName: 'google-fonts-css' },
          },
          {
            urlPattern: ({ url }) => url.origin === 'https://fonts.gstatic.com',
            handler: 'CacheFirst',
            options: {
              cacheName: 'google-fonts-files',
              expiration: { maxEntries: 30, maxAgeSeconds: 365 * DAY },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            // Портрет (Wikimedia) и обложки видео
            urlPattern: ({ url }) => url.origin === 'https://upload.wikimedia.org' || url.origin === 'https://i.ytimg.com',
            handler: 'CacheFirst',
            options: {
              cacheName: 'images',
              expiration: { maxEntries: 60, maxAgeSeconds: 30 * DAY },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
    }),
  ],
})
