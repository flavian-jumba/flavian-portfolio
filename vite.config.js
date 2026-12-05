import { copyFileSync } from 'node:fs'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// Runs the Cloud Function handlers (functions/src/handlers/*.js) inside the Vite dev server,
// so `npm run dev` serves /api/* locally without the Firebase emulators.
function localApi() {
  return {
    name: 'local-api',
    configureServer(server) {
      // the AI's fallback knowledge (same copy step as the deploy)
      copyFileSync('src/data/content.js', 'functions/src/defaultContent.js')
      server.middlewares.use(async (req, res, next) => {
        const name = req.url?.match(/^\/api\/([a-z-]+)(?:[?#]|$)/)?.[1]
        if (!name) return next()
        try {
          const mod = await server.ssrLoadModule(`/functions/src/handlers/${name}.js`)
          const handler = mod[req.method]
          if (!handler) {
            res.statusCode = 405
            return res.end()
          }
          const chunks = []
          for await (const c of req) chunks.push(c)
          const controller = new AbortController()
          res.on('close', () => controller.abort())
          const request = new Request(`http://localhost${req.originalUrl}`, {
            method: req.method,
            headers: req.headers,
            body: ['POST', 'PUT', 'PATCH'].includes(req.method) ? Buffer.concat(chunks) : undefined,
            signal: controller.signal,
          })
          const response = await handler(request)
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
          server.config.logger.error(`[api/${name}] ${err?.stack || err}`)
          if (!res.headersSent) res.statusCode = 500
          res.end('Local API error.')
        }
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // make server-only values from .env.local available to the local API (never to the browser)
  const env = loadEnv(mode, process.cwd(), '')
  for (const key of ['OPENROUTER_API_KEY', 'OPENROUTER_MODEL', 'OPENROUTER_BASE_URL', 'ALLOWED_ORIGINS', 'SITE_URL', 'FIRESTORE_EMULATOR_HOST']) {
    if (env[key] && !process.env[key]) process.env[key] = env[key]
  }
  return { plugins: [react(), localApi()] }
})
