import { defineConfig, minimal2023Preset as preset } from '@vite-pwa/assets-generator/config'

/** Генерация иконок PWA: npm run generate:icons */
export default defineConfig({
  headLinkOptions: { preset: '2023' },
  preset: {
    ...preset,
    maskable: { ...preset.maskable, resizeOptions: { background: '#1f4d3a' } },
    apple: { ...preset.apple, resizeOptions: { background: '#1f4d3a' } },
  },
  images: ['public/logo.svg'],
})
