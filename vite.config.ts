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
  build: {
    rolldownOptions: {
      output: {
        // Libraries change rarely, so give them their own long-cached chunks; pages and content
        // change with every content edit. Pages themselves are lazy-loaded per route (App.tsx).
        codeSplitting: {
          groups: [
            {
              name: 'react',
              test: /node_modules[\\/](react|react-dom|react-router|react-router-dom|@remix-run|scheduler)[\\/]/,
            },
            {
              name: 'markdown',
              test: /node_modules[\\/](react-markdown|remark-[^\\/]+|micromark[^\\/]*|mdast-[^\\/]+|hast-[^\\/]+|unist-[^\\/]+|unified|vfile[^\\/]*|property-information|html-url-attributes|space-separated-tokens|comma-separated-tokens|decode-named-character-reference|character-entities[^\\/]*|devlop|bail|trough|is-plain-obj|ccount|markdown-table|longest-streak|zwitch|trim-lines|estree-util-[^\\/]+|style-to-[^\\/]+|inline-style-parser|extend)[\\/]/,
            },
          ],
        },
      },
    },
  },
})
