// Lets the handlers stay plain web-standard (Request → Response) functions — the same shape the
// Vite dev server calls locally — while running on Cloud Functions' Express-style req/res.

export function toExpress(handlers) {
  return async (req, res) => {
    const handler = handlers[req.method]
    if (!handler) return res.status(405).set('Allow', Object.keys(handlers).join(', ')).end()

    const headers = new Headers()
    for (const [k, v] of Object.entries(req.headers)) if (v != null) headers.set(k, Array.isArray(v) ? v.join(', ') : String(v))
    const controller = new AbortController()
    res.on('close', () => controller.abort())
    const request = new Request(`https://${req.get('host') || 'localhost'}${req.originalUrl}`, {
      method: req.method,
      headers,
      body: ['GET', 'HEAD'].includes(req.method) ? undefined : req.rawBody,
      signal: controller.signal,
    })

    const response = await handler(request)
    res.status(response.status)
    response.headers.forEach((v, k) => res.setHeader(k, v))
    if (!response.body) return res.end()
    const reader = response.body.getReader()
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      res.write(Buffer.from(value))
    }
    res.end()
  }
}
