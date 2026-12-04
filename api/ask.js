// POST /api/ask — Vercel serverless function for the "Ask Flavian" assistant.
// Keeps the OpenRouter key on the server, limits abuse, and streams the answer
// back to the browser as plain text.
//
// Environment variables (set in Vercel → Project → Settings → Environment Variables):
//   OPENROUTER_API_KEY   required — your OpenRouter key
//   OPENROUTER_MODEL     optional — defaults to anthropic/claude-haiku-5.5
//   ALLOWED_ORIGINS      optional — comma-separated site origins allowed to call this
//                        (e.g. https://flavian.dev,https://flavian-portfolio.vercel.app)
//   SITE_URL             optional — sent to OpenRouter for app attribution
import { buildSystemPrompt } from '../lib/askPrompt.js'

const MODEL = process.env.OPENROUTER_MODEL || 'anthropic/claude-haiku-5.5'
const BASE_URL = process.env.OPENROUTER_BASE_URL || 'https://openrouter.ai/api/v1'

const LIMITS = {
  questionChars: 600,
  historyMessages: 8,
  historyChars: 2000,
  jobChars: 8000,
  jobMinChars: 40,
  maxTokens: { chat: 500, fit: 1100 },
  perHour: 20, // requests per visitor per hour (per warm server instance)
}

// Best-effort in-memory rate limit. Serverless instances can be recycled, so the
// OpenRouter key's own monthly spending limit is the real safety net.
const hits = new Map()
function rateLimited(ip) {
  const now = Date.now()
  const windowStart = now - 60 * 60 * 1000
  const list = (hits.get(ip) || []).filter((t) => t > windowStart)
  if (list.length >= LIMITS.perHour) {
    hits.set(ip, list)
    return true
  }
  list.push(now)
  hits.set(ip, list)
  if (hits.size > 5000) hits.clear()
  return false
}

const text = (body, status, extra = {}) =>
  new Response(body, { status, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', ...extra } })

function originAllowed(request) {
  const allowed = (process.env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean)
  if (!allowed.length) return true
  const origin = request.headers.get('origin')
  return !origin || allowed.includes(origin) || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)
}

function cleanHistory(messages) {
  if (!Array.isArray(messages)) return null
  const cleaned = messages
    .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim())
    .slice(-LIMITS.historyMessages)
    .map((m) => ({ role: m.role, content: m.content.slice(0, LIMITS.historyChars) }))
  if (!cleaned.length || cleaned[cleaned.length - 1].role !== 'user') return null
  if (cleaned[cleaned.length - 1].content.length > LIMITS.questionChars) return null
  return cleaned
}

export async function POST(request) {
  if (!process.env.OPENROUTER_API_KEY) return text('The AI assistant is not configured yet.', 503)
  if (!originAllowed(request)) return text('Not allowed.', 403)

  const ip = (request.headers.get('x-forwarded-for') || '').split(',')[0].trim() || request.headers.get('x-real-ip') || 'unknown'
  if (rateLimited(ip)) return text("You've asked a lot of questions — please try again in a little while.", 429)

  let body
  try {
    body = await request.json()
  } catch {
    return text('Invalid request.', 400)
  }

  const mode = body?.mode === 'fit' ? 'fit' : 'chat'
  let messages
  if (mode === 'fit') {
    const job = typeof body.jobDescription === 'string' ? body.jobDescription.trim() : ''
    if (job.length < LIMITS.jobMinChars) return text('Please paste a longer job description.', 400)
    messages = [{ role: 'user', content: `<job>\n${job.slice(0, LIMITS.jobChars)}\n</job>` }]
  } else {
    messages = cleanHistory(body?.messages)
    if (!messages) return text(`Please keep questions under ${LIMITS.questionChars} characters.`, 400)
  }

  let upstream
  try {
    upstream = await fetch(`${BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': process.env.SITE_URL || 'https://github.com/flavian-jumba/flavian-portfolio',
        'X-Title': 'Ask Flavian',
      },
      body: JSON.stringify({
        model: MODEL,
        stream: true,
        temperature: 0.3,
        max_tokens: LIMITS.maxTokens[mode],
        messages: [{ role: 'system', content: buildSystemPrompt(mode) }, ...messages],
      }),
      signal: request.signal,
    })
  } catch {
    return text('Could not reach the AI service. Please try again.', 502)
  }

  if (!upstream.ok || !upstream.body) {
    const status = upstream.status === 429 ? 429 : 502
    return text(status === 429 ? 'The AI is busy right now — try again in a minute.' : 'The AI service returned an error. Please try again.', status)
  }

  // Turn OpenRouter's server-sent events into a plain stream of answer text.
  const decoder = new TextDecoder()
  const encoder = new TextEncoder()
  let buffer = ''
  const stream = new ReadableStream({
    async start(controller) {
      const reader = upstream.body.getReader()
      try {
        for (;;) {
          const { done, value } = await reader.read()
          if (done) break
          buffer += decoder.decode(value, { stream: true })
          let nl
          while ((nl = buffer.indexOf('\n')) !== -1) {
            const line = buffer.slice(0, nl).trim()
            buffer = buffer.slice(nl + 1)
            if (!line.startsWith('data:')) continue // skips ": OPENROUTER PROCESSING" keep-alives
            const data = line.slice(5).trim()
            if (data === '[DONE]') continue
            try {
              const json = JSON.parse(data)
              if (json.error) {
                controller.enqueue(encoder.encode('\n\n_(The answer was cut short — please try again.)_'))
                continue
              }
              const delta = json.choices?.[0]?.delta?.content
              if (delta) controller.enqueue(encoder.encode(delta))
            } catch {
              /* partial or non-JSON line — ignore */
            }
          }
        }
      } catch {
        controller.enqueue(encoder.encode('\n\n_(Connection interrupted.)_'))
      } finally {
        controller.close()
      }
    },
    cancel() {
      upstream.body.cancel().catch(() => {})
    },
  })

  return new Response(stream, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', 'X-Accel-Buffering': 'no' },
  })
}

export function GET() {
  return text('Send a POST request.', 405, { Allow: 'POST' })
}
