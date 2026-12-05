// POST /draftProject — the admin app's "Write it with AI" on a project.
// Takes Flavian's rough notes plus screenshot URLs (already uploaded to Firebase Storage) and
// returns a filled-in project in the same shape and voice as the projects on the site.
// Admin only: needs the admin's Firebase ID token (Authorization: Bearer <token>).
import { FieldValue } from 'firebase-admin/firestore'
import { ADMIN_EMAIL, auth, db } from '../lib/admin.js'
import { aiSettings } from '../lib/aiSettings.js'
import { localDay } from '../lib/visit.js'

const BASE_URL = process.env.OPENROUTER_BASE_URL || 'https://openrouter.ai/api/v1'
const MAX_IMAGES = 6
const IMAGE_HOSTS = /^https:\/\/(firebasestorage\.googleapis\.com|storage\.googleapis\.com|[a-z0-9.-]*jumbaflavian\.com|flavianportfolio\.web\.app)\//

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Authorization, Content-Type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}
const reply = (status, body) => Response.json(body, { status, headers: cors })

export function OPTIONS() {
  return new Response(null, { status: 204, headers: cors })
}

async function examples() {
  try {
    const snap = await db().collection('projects').orderBy('order').limit(12).get()
    const all = snap.docs.map((d) => d.data())
    const categories = [...new Set(all.map((p) => p.category).filter(Boolean))]
    const samples = all
      .filter((p) => p.summary && p.overview && p.highlights?.length)
      .slice(0, 2)
      .map((p) => ({ title: p.title, client: p.client, category: p.category, date: p.date, location: p.location, summary: p.summary, overview: p.overview, stack: p.stack, highlights: p.highlights }))
    return { categories, samples }
  } catch {
    return { categories: [], samples: [] }
  }
}

const SYSTEM = `You write project entries for the portfolio website of Jumba Flavian, a self-taught full stack developer in Nairobi, Kenya.
From his rough notes (and screenshots, if any) write ONE project entry as JSON.

RULES
- Use only facts from the notes and what is visible in the screenshots. Never invent clients, numbers, users, ratings or results. If something isn't given, leave that field as an empty string or empty list.
- Match the voice of the EXAMPLES: plain, warm, concrete. "summary" leads with the problem people had, then what the project does about it (1–2 sentences, no hype words). "overview" is 2–4 sentences on what it is and how it works.
- "highlights": 3–4 items, each {"title": 2–4 words, "text": one specific sentence}.
- "stack": short technology names (e.g. "Laravel", "React Native", "M-Pesa").
- "category": reuse one of the existing categories when it fits; otherwise make a short one in the same style.
- "galleryType": "phone" if the screenshots are tall mobile screens, otherwise "browser".
- "captions": one short caption per screenshot, in the order given (empty list if none).
- "links": only URLs that appear in the notes, as {"label", "url"}.

Return ONLY a JSON object with exactly these keys:
{"title","client","category","date","location","summary","overview","stack","highlights","galleryType","captions","links"}`

const str = (v, n) => (typeof v === 'string' ? v.trim().slice(0, n) : '')
const list = (v, n) => (Array.isArray(v) ? v.slice(0, n) : [])

function clean(raw, imageCount) {
  return {
    title: str(raw.title, 120),
    client: str(raw.client, 120),
    category: str(raw.category, 60),
    date: str(raw.date, 40),
    location: str(raw.location, 80),
    summary: str(raw.summary, 600),
    overview: str(raw.overview, 1500),
    stack: list(raw.stack, 12).map((s) => str(s, 40)).filter(Boolean),
    highlights: list(raw.highlights, 6)
      .map((h) => ({ title: str(h?.title, 60), text: str(h?.text, 300) }))
      .filter((h) => h.title || h.text),
    galleryType: raw.galleryType === 'phone' ? 'phone' : 'browser',
    captions: list(raw.captions, imageCount).map((c) => str(c, 120)),
    links: list(raw.links, 6)
      .map((l) => ({ label: str(l?.label, 40), url: str(l?.url, 300) }))
      .filter((l) => /^https?:\/\//.test(l.url)),
  }
}

export async function POST(request) {
  if (!process.env.OPENROUTER_API_KEY) return reply(503, { error: 'The AI key is not set on the server.' })
  const token = (request.headers.get('authorization') || '').replace(/^Bearer\s+/i, '')
  try {
    const user = await auth().verifyIdToken(token)
    if (user.email?.toLowerCase() !== ADMIN_EMAIL) return reply(403, { error: 'Not allowed.' })
  } catch {
    return reply(401, { error: 'Sign in again.' })
  }

  let body
  try {
    body = await request.json()
  } catch {
    return reply(400, { error: 'Invalid request.' })
  }
  const notes = str(body.notes, 6000)
  const images = list(body.images, MAX_IMAGES).filter((u) => typeof u === 'string' && IMAGE_HOSTS.test(u))
  if (notes.length < 20 && !images.length) return reply(400, { error: 'Write a few sentences about the project, or add screenshots.' })

  const settings = await aiSettings()
  const { categories, samples } = await examples()
  const userText = `EXISTING CATEGORIES: ${JSON.stringify(categories)}
EXAMPLES (style to match):
${JSON.stringify(samples)}

FLAVIAN'S NOTES:
${notes || '(no notes — work from the screenshots)'}

${images.length ? `${images.length} screenshot(s) attached, in order.` : 'No screenshots.'}`

  let res
  try {
    res = await fetch(`${BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': process.env.SITE_URL || 'https://jumbaflavian.com',
        'X-Title': 'Portfolio Admin',
      },
      body: JSON.stringify({
        model: settings.draftModel || settings.model,
        temperature: 0.4,
        max_tokens: 1500,
        usage: { include: true },
        messages: [
          { role: 'system', content: SYSTEM },
          {
            role: 'user',
            content: [{ type: 'text', text: userText }, ...images.map((url) => ({ type: 'image_url', image_url: { url } }))],
          },
        ],
      }),
    })
  } catch {
    return reply(502, { error: 'Could not reach the AI service.' })
  }
  const json = await res.json().catch(() => null)
  if (!res.ok || !json) {
    console.error('[draft] upstream', res.status, JSON.stringify(json)?.slice(0, 300))
    return reply(502, { error: json?.error?.message ? `AI service: ${json.error.message}` : 'The AI service returned an error.' })
  }

  const text = json.choices?.[0]?.message?.content || ''
  const match = text.match(/\{[\s\S]*\}/)
  let draft
  try {
    draft = clean(JSON.parse(match ? match[0] : text), images.length)
  } catch {
    console.error('[draft] unparseable', text.slice(0, 300))
    return reply(502, { error: 'The AI answer was not in the expected format — try again.' })
  }

  const cost = Number(json.usage?.cost) || 0
  try {
    await db()
      .doc(`aiUsage/${localDay().day}`)
      .set(
        {
          day: localDay().day,
          drafts: FieldValue.increment(1),
          promptTokens: FieldValue.increment(json.usage?.prompt_tokens || 0),
          completionTokens: FieldValue.increment(json.usage?.completion_tokens || 0),
          costUsd: FieldValue.increment(cost),
        },
        { merge: true },
      )
  } catch (err) {
    console.error('[draft] could not record usage', err)
  }

  return reply(200, { draft, model: json.model || settings.model, costUsd: cost })
}
