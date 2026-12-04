import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// Runs the Vercel function in api/ask.js inside the Vite dev server,
// so `npm run dev` works locally without the Vercel CLI.
function localApi() {
  return {
    name: 'local-api',
    configureServer(server) {
      server.middlewares.use('/api/ask', async (req, res) => {
        try {
          const { POST, GET } = await server.ssrLoadModule('/api/ask.js')
          const chunks = []
          for await (const c of req) chunks.push(c)
          const controller = new AbortController()
          res.on('close', () => controller.abort())
          const request = new Request(`http://localhost${req.originalUrl}`, {
            method: req.method,
            headers: req.headers,
            body: req.method === 'POST' ? Buffer.concat(chunks) : undefined,
            signal: controller.signal,
          })
          const response = await (req.method === 'POST' ? POST(request) : GET(request))
          res.statusCode = response.status
          response.headers.forEach((v, k) => res.setHeader(k, v))
          if (!response.body) return res.end()
          const reader = response.body.getReader()
          for (;;) {
            const { done, value } = await reader.read()
            if (done) break
            res.write(value)
          }
          res.end()
        } catch (err) {
          server.config.logger.error(`[api/ask] ${err?.stack || err}`)
          if (!res.headersSent) res.statusCode = 500
          res.end('Local API error.')
        }
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // make OPENROUTER_* values from .env.local available to the local API (never to the browser)
  const env = loadEnv(mode, process.cwd(), '')
  for (const key of ['OPENROUTER_API_KEY', 'OPENROUTER_MODEL', 'OPENROUTER_BASE_URL', 'ALLOWED_ORIGINS', 'SITE_URL']) {
    if (env[key] && !process.env[key]) process.env[key] = env[key]
  }
  return { plugins: [react(), localApi()] }
})
