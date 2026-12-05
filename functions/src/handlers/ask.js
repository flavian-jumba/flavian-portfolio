// POST /api/ask — the "Ask Flavian" assistant (chat + job-fit check).
// Keeps the OpenRouter key on the server (Secret Manager → process.env.OPENROUTER_API_KEY),
// applies the limits set in the admin app's AI tab, streams the answer back as plain text,
// and logs each conversation with its token use and cost for the admin app.
import { FieldValue, Timestamp } from 'firebase-admin/firestore'
import { db } from '../lib/admin.js'
import { aiSettings } from '../lib/aiSettings.js'
import { buildSystemPrompt } from '../lib/askPrompt.js'
import { clientIp, geoOf } from '../lib/geo.js'
import { localDay } from '../lib/visit.js'

const BASE_URL = process.env.OPENROUTER_BASE_URL || 'https://openrouter.ai/api/v1'
const ORIGINS = (process.env.ALLOWED_ORIGINS || 'https://jumbaflavian.com,https://www.jumbaflavian.com,https://flavianportfolio.web.app,https://flavianportfolio.firebaseapp.com')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean)

const LIMITS = { questionChars: 600, historyMessages: 8, historyChars: 2000, jobChars: 8000, jobMinChars: 40 }

// Best-effort per-visitor limit. Instances come and go, so the daily budget is the real cap.
const hits = new Map()
function rateLimited(ip, perHour) {
  const now = Date.now()
  const list = (hits.get(ip) || []).filter((t) => t > now - 3600_000)
  if (list.length >= perHour) {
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
  const origin = request.headers.get('origin')
  return !origin || ORIGINS.includes(origin) || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)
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

async function spentToday(day) {
  try {
    return (await db().doc(`aiUsage/${day}`).get()).get('costUsd') || 0
  } catch {
    return 0
  }
}

export async function POST(request) {
  if (!process.env.OPENROUTER_API_KEY) return text('The AI assistant is not configured yet.', 503)
  if (!originAllowed(request)) return text('Not allowed.', 403)

  const settings = await aiSettings()
  if (!settings.enabled) return text('The assistant is taking a break — email Flavian and he’ll answer himself.', 503)
  if (rateLimited(clientIp(request), settings.perHour)) return text("You've asked a lot of questions — please try again in a little while.", 429)

  const { day } = localDay()
  if (settings.dailyBudgetUsd > 0 && (await spentToday(day)) >= settings.dailyBudgetUsd) {
    return text('The assistant has answered a lot of questions today — please try again tomorrow, or email Flavian.', 429)
  }

  let body
  try {
    body = await request.json()
  } catch {
    return text('Invalid request.', 400)
  }

  const mode = body?.mode === 'fit' ? 'fit' : 'chat'
  let messages
  let question
  if (mode === 'fit') {
    const job = typeof body.jobDescription === 'string' ? body.jobDescription.trim() : ''
    if (job.length < LIMITS.jobMinChars) return text('Please paste a longer job description.', 400)
    question = job.slice(0, LIMITS.jobChars)
    messages = [{ role: 'user', content: `<job>\n${question}\n</job>` }]
  } else {
    messages = cleanHistory(body?.messages)
    if (!messages) return text(`Please keep questions under ${LIMITS.questionChars} characters.`, 400)
    question = messages[messages.length - 1].content
  }
  const sessionId = typeof body.sessionId === 'string' && /^[a-z0-9-]{8,48}$/i.test(body.sessionId) ? body.sessionId : ''

  let upstream
  try {
    upstream = await fetch(`${BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': process.env.SITE_URL || 'https://jumbaflavian.com',
        'X-Title': 'Ask Flavian',
      },
      body: JSON.stringify({
        model: settings.model,
        stream: true,
        temperature: settings.temperature,
        max_tokens: mode === 'fit' ? settings.maxTokensFit : settings.maxTokensChat,
        usage: { include: true }, // OpenRouter adds token counts and cost to the last chunk
        messages: [{ role: 'system', content: await buildSystemPrompt(mode, settings.extraInstructions) }, ...messages],
      }),
      signal: request.signal,
    })
  } catch {
    return text('Could not reach the AI service. Please try again.', 502)
  }

  if (!upstream.ok || !upstream.body) {
    const status = upstream.status === 429 ? 429 : 502
    console.error('[ask] upstream', upstream.status, (await upstream.text().catch(() => '')).slice(0, 300))
    return text(status === 429 ? 'The AI is busy right now — try again in a minute.' : 'The AI service returned an error. Please try again.', status)
  }

  // Turn OpenRouter's server-sent events into a plain stream of answer text.
  const decoder = new TextDecoder()
  const encoder = new TextEncoder()
  let buffer = ''
  let answer = ''
  let usage = null
  let model = settings.model
  const started = Date.now()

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
              if (json.usage) usage = json.usage
              if (json.model) model = json.model
              if (json.error) {
                controller.enqueue(encoder.encode('\n\n_(The answer was cut short — please try again.)_'))
                continue
              }
              const delta = json.choices?.[0]?.delta?.content
              if (delta) {
                answer += delta
                controller.enqueue(encoder.encode(delta))
              }
            } catch {
              /* partial or non-JSON line — ignore */
            }
          }
        }
      } catch {
        controller.enqueue(encoder.encode('\n\n_(Connection interrupted.)_'))
      } finally {
        await record({ request, settings, day, mode, question, answer, usage, model, sessionId, ms: Date.now() - started })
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

/** Daily usage counters (always) and the conversation itself (if logging is on). */
async function record({ request, settings, day, mode, question, answer, usage, model, sessionId, ms }) {
  try {
    const store = db()
    const promptTokens = usage?.prompt_tokens || 0
    const completionTokens = usage?.completion_tokens || 0
    const cost = Number(usage?.cost) || 0
    const batch = store.batch()
    batch.set(
      store.doc(`aiUsage/${day}`),
      {
        day,
        requests: FieldValue.increment(1),
        [mode === 'fit' ? 'fits' : 'chats']: FieldValue.increment(1),
        promptTokens: FieldValue.increment(promptTokens),
        completionTokens: FieldValue.increment(completionTokens),
        costUsd: FieldValue.increment(cost),
      },
      { merge: true },
    )
    if (settings.logConversations) {
      // Hosting strips location headers on the way here; borrow it from the visit instead.
      let geo = geoOf(request)
      if (!geo.country && sessionId) {
        const visit = (await store.doc(`sessions/${sessionId}`).get()).data()
        if (visit) geo = { country: visit.country || '', city: visit.city || '' }
      }
      batch.set(store.collection('conversations').doc(), {
        type: mode === 'fit' ? 'fit' : 'ask',
        text: question,
        answer: answer.slice(0, 12_000),
        sessionId,
        country: geo.country,
        city: geo.city,
        model,
        promptTokens,
        completionTokens,
        costUsd: cost,
        ms,
        at: Timestamp.now(),
      })
    }
    await batch.commit()
  } catch (err) {
    console.error('[ask] could not record usage', err)
  }
}

export function GET() {
  return text('Send a POST request.', 405, { Allow: 'POST' })
}
