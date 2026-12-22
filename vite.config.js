import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

// Konfiguracja Vite: Reacta (JSX), Tailwind (style) i PWA (instalacja + offline)
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      // Nowa wersja aplikacji podmienia się sama przy kolejnym otwarciu.
      // Dane treningowe (localStorage) zostają nietknięte przy aktualizacjach.
      registerType: 'autoUpdate',
      includeAssets: ['icons/cat-apple-touch.png'],
      // Do cache offline trafiają też zdjęcia profilowe (domyślnie tylko kod i style)
      workbox: { globPatterns: ['**/*.{js,css,html,png,jpg,webp,woff2,webmanifest}'] },
      // Plik manifest.webmanifest: jak aplikacja wygląda po zainstalowaniu na telefonie
      manifest: {
        name: 'PurrGainz',
        short_name: 'PurrGainz',
        description: 'Dziennik treningów siłowych i progresu',
        lang: 'pl',
        display: 'standalone', // pełny ekran, bez paska przeglądarki
        orientation: 'portrait',
        start_url: '/',
        scope: '/',
        background_color: '#0a0a0a',
        theme_color: '#0a0a0a',
        icons: [
          { src: 'icons/cat-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/cat-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/cat-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
})
