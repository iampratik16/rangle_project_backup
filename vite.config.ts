import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  // Relative asset paths: the app is served from a GCS sub-path
  // (storage.googleapis.com/<bucket>/), so absolute "/assets/..." 404s and the
  // page renders blank. "./" makes assets resolve relative to index.html.
  // Works with HashRouter (routes live in the hash; the document is always index.html).
  base: './',
  plugins: [react()],
  resolve: {
    alias: { '@': '/src' },
  },
  server: {
    port: 5173,
    open: true,
  },
})
