import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),

    VitePWA({
      registerType: 'autoUpdate',

      manifest: {
        name: 'CampusEats · s2-hushushus',
        short_name: 'CampusEats',
        description: 'CampusEats for IIUM',
        start_url: '/',
        display: 'standalone',
        background_color: '#ffffff',
        theme_color: '#0f766e',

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
        navigateFallback: '/index.html',

        runtimeCaching: [
          // ── Feature: Queue Estimator · owner 2416428 ──
          // Your own feature route will be added separately.

          // ── Feature: Favorites · owner 2418002 ──
          // Member adds their own route.

          // ── Feature: Ratings & Reviews · owner 2419572 ──
          // Member adds their own route.

          // ── Feature: Group Orders · owner 2413110 ──
          // Member adds their own route.

          // ── Feature: Allergen & Halal Info · owner 2413997 ──
          // Member adds their own route.
        ],
      },
    }),
  ],
})