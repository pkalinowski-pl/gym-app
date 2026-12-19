import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Konfiguracja Vite: wtyczka Reacta (obsługa JSX) i wtyczka Tailwinda (style)
export default defineConfig({
  plugins: [react(), tailwindcss()],
})
