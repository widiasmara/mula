import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf-8'));

// Service worker di dev hanya diaktifkan saat eksplisit: `npm run dev:pwa`.
// Ini mencegah cache dev menyajikan versi lama saat `npm run dev` biasa.
const enableDevSW = process.env.PWA_DEV === 'true';

// GitHub Pages project site disajikan di subpath. Build lokal tetap di root;
// CI menyetel MULA_BASE=/mula/ (custom domain cukup MULA_BASE=/).
const base = process.env.MULA_BASE || '/';

export default defineConfig({
  base,
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
    __BUILD_TIME__: JSON.stringify(new Date().toISOString())
  },
  plugins: [
    tailwindcss(),
    VitePWA({
      // Registrasi manual via `virtual:pwa-register` (agar bisa reload saat update).
      injectRegister: false,
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg'],
      manifest: {
        name: 'Mula',
        short_name: 'Mula',
        description: 'Cukup dua menit. Mulai saja.',
        lang: 'id',
        theme_color: '#0F172A',
        background_color: '#0F172A',
        display: 'standalone',
        // id/start_url/scope diturunkan otomatis dari `base` oleh vite-plugin-pwa.
        // Path ikon relatif terhadap manifest agar aman di subpath.
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'icons/maskable-192.png', sizes: '192x192', type: 'image/png', purpose: 'maskable' },
          { src: 'icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2}'],
        cleanupOutdatedCaches: true,
        clientsClaim: true,
        skipWaiting: true
      },
      devOptions: {
        enabled: enableDevSW,
        type: 'module'
      }
    })
  ]
});