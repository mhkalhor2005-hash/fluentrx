import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// Relative base: the same build runs on GitHub Pages, Vercel or any static host.
export default defineConfig({
  base: './',
  define: { __BUILD_TIME__: JSON.stringify(new Date().toISOString()) },
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: false, // src/lib/update.ts registers it and reloads at a safe moment
      includeAssets: ['icon.svg'],
      manifest: {
        name: 'FluentRx — معلم انگلیسی شخصی',
        short_name: 'FluentRx',
        description: 'Personal AI English tutor: placement test, voice tutor, spaced review, pronunciation and IELTS practice.',
        lang: 'fa',
        dir: 'rtl',
        theme_color: '#0a0f1e',
        background_color: '#0a0f1e',
        display: 'standalone',
        orientation: 'portrait',
        start_url: './',
        scope: './',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        navigateFallback: 'index.html',
        skipWaiting: true,
        clientsClaim: true,
        importScripts: ['sw-update.js'],
        globIgnores: ['sw-update.js'],
        // Listening files are large, so each one is kept only after it has been played once; then it works offline.
        runtimeCaching: [{
          urlPattern: /\/audio\/[\w-]+\.mp3$/,
          handler: 'CacheFirst',
          options: { cacheName: 'listening-audio', expiration: { maxEntries: 40 }, cacheableResponse: { statuses: [200] } },
        }],
      },
    }),
  ],
})
