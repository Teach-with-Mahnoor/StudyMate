import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { askGemini } from './server/gemini'

// Serves the same /api routes locally that Vercel serves online.
export default defineConfig(({ mode }) => {
  Object.assign(process.env, loadEnv(mode, process.cwd(), ''))
  return {
    plugins: [react(), {
      name: 'local-api',
      configureServer(server) {
        server.middlewares.use('/api/health', (_req, res) => {
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ status: 'ok', service: 'StudyMate Backend AI Proxy' }))
        })
        server.middlewares.use('/api/ai/ask', (req, res) => {
          res.setHeader('Content-Type', 'application/json')
          if (req.method !== 'POST') {
            res.statusCode = 405
            res.end(JSON.stringify({ status: 'error', message: 'Use POST.' }))
            return
          }
          let body = ''
          req.on('data', chunk => (body += chunk))
          req.on('end', async () => {
            try {
              const question: unknown = JSON.parse(body).question
              const result = await askGemini(question)
              res.statusCode = result.code
              res.end(JSON.stringify(result.body))
            } catch {
              res.statusCode = 400
              res.end(JSON.stringify({ status: 'error', message: 'Request body must be valid JSON containing a question.' }))
            }
          })
          req.on('error', () => {
            if (!res.writableEnded) {
              res.statusCode = 400
              res.end(JSON.stringify({ status: 'error', message: 'Could not read the request body.' }))
            }
          })
        })
      },
    }],
  }
})
