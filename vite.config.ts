import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { port: 5183 },
  // three.js is its own lazy chunk, fetched after the page is readable.
  build: { chunkSizeWarningLimit: 700 },
})
