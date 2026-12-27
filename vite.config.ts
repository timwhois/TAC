import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { resolve } from 'node:path'
import { renderJournalRequest } from './scripts/journal.mjs'

function journalDevPlugin(): Plugin {
  return {
    name: 'journal-dev',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const pathname = (req.url || '').split('?')[0]
        if (pathname !== '/journal' && pathname !== '/journal/' && !pathname.startsWith('/journal/')) return next()
        const result = renderJournalRequest(resolve(import.meta.dirname, 'content/journal'), pathname, 'dev')
        if (!result) return next()
        if (result.redirect) {
          res.statusCode = 302
          res.setHeader('Location', result.redirect)
        } else {
          res.statusCode = result.status
        }
        res.setHeader('Content-Type', 'text/html; charset=utf-8')
        res.end(result.html)
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), journalDevPlugin()],
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        dictionary: resolve(import.meta.dirname, 'dictionary.html'),
      },
    },
  },
})
