import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// base: './' keeps every asset path relative, so dist/ works on any static host
// and under any sub-path. Routing uses HashRouter for the same reason.
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  server: { port: 3022, strictPort: true },
  preview: { port: 3022 },
})
