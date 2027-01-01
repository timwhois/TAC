import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { resolve } from 'node:path'
import { readFileSync } from 'node:fs'
import { renderJournalRequest } from './scripts/journal.mjs'

function serveJournal(mode: 'dev' | 'preview') {
  return (req: {url?: string}, res: {statusCode: number; setHeader: (name: string, value: string) => void; end: (body: string) => void}, next: () => void) => {
    const pathname = (req.url || '').split('?')[0]
    if (pathname !== '/journal' && pathname !== '/journal/' && !pathname.startsWith('/journal/')) return next()
    const result = renderJournalRequest(resolve(import.meta.dirname, 'content/journal'), pathname, mode)
    if (!result) return next()
    if (result.redirect) {
      res.statusCode = 302
      res.setHeader('Location', result.redirect)
    } else {
      res.statusCode = result.status
    }
    res.setHeader('Content-Type', 'text/html; charset=utf-8')
    res.end(result.html)
  }
}

function journalDevPlugin(): Plugin {
  return {
    name: 'journal-dev',
    configureServer(server) {
      server.middlewares.use(serveJournal('dev'))
    },
    configurePreviewServer(server) {
      server.middlewares.use((req, res, next) => {
        const pathname = (req.url || '').split('?')[0]
        const file = pathname === '/journal' || pathname === '/journal/'
          ? resolve(import.meta.dirname, 'dist/journal.html')
          : pathname.startsWith('/journal/')
            ? resolve(import.meta.dirname, `dist/journal/${pathname.slice('/journal/'.length).replace(/\/$/, '')}.html`)
            : ''
        if (!file) return next()
        try {
          const html = readFileSync(file, 'utf8')
          res.statusCode = 200
          res.setHeader('Content-Type', 'text/html; charset=utf-8')
          res.end(html)
        } catch {
          next()
        }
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
