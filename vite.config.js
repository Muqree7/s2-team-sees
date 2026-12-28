import { VitePWA } from 'vite-plugin-pwa'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), VitePWA({
    manifest: false,
    registerType: 'autoUpdate',
    workbox: {
      navigateFallback: 'index.html',
      runtimeCaching: [
        // Feature: opening-hours · owner 2415599
        {
          urlPattern: ({ url, sameOrigin }) => sameOrigin && url.pathname === '/api/vendors.json',
          handler: 'NetworkFirst',
          options: { cacheName: 'opening-hours-directory', networkTimeoutSeconds: 3,
            expiration: { maxEntries: 1, maxAgeSeconds: 86400 } },
        },
      ],
    },
  })],
})
