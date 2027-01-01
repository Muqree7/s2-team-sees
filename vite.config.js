import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// Group project v1.1 Setup lead 2413411
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icons/apple-touch-icon.png'],
      manifest: {
        name: 'CampusEats - <group-name>',
        short_name: 'CampusEats',
        description: 'Pre-order food from IIUM mahallah shops.',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        theme_color: '#00685e',
        background_color: '#f7f8fa',
        icons: [
          {
            src: '/icons/pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: '/icons/pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
          },
          {
            src: '/icons/maskable-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,webmanifest}'],
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [/^\/__\//],
        runtimeCaching: [
          // Feature: allergens-and-halal (The View) owner 2413411
          {
            urlPattern: ({ url }) => url.pathname === '/data/allergens-and-halal.json',
            handler: 'StaleWhileRevalidate',
            options: { cacheName: 'allergens-data' },
          },
          // Feature: easy-ordering (Leblanc) owner 2417645
          // Feature: opening-hours (Kafe Mahallah Zubair) owner 2415599
          {
            urlPattern: ({ url, sameOrigin }) => sameOrigin && url.pathname === '/data/opening-hours.json',
            handler: 'StaleWhileRevalidate',
            options: { cacheName: 'opening-hours-data' },
          },
          // Feature: favourites (Kedai Makan Pantai Timur) owner 2410589
          // Feature: rating-review (Panda) owner 2415665
          // App: menu photos (links to other sites) Setup lead 2413411
          {
            urlPattern: ({ request }) => request.destination === 'image',
            handler: 'CacheFirst',
            options: {
              cacheName: 'menu-images',
              expiration: { maxEntries: 60, maxAgeSeconds: 60 * 60 * 24 * 30 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
    }),
  ],
  // Keep any existing `test: { ... }` block here if present.
})