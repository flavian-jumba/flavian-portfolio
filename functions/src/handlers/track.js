// POST /api/track — receives visit events from src/lib/track.js, stores them in Firestore
// for the admin app's Insights tab, and pushes notifications to the admin app.
//
// Runs as a Cloud Function behind Firebase Hosting's /api/track rewrite.
//
// Firestore (admin-only by firestore.rules; written here with the Admin SDK):
//   sessions/{sid}            one visit: where from, device, pages, time, flags, lead score
//   sessions/{sid}/events/*   every page view / click / question, in order
//   visitors/{vid}            first/last seen and visit count, for "returning visitor"
//   daily/{YYYY-MM-DD}        counters for charts (Nairobi time)
//   conversations/*           Ask-AI questions + answers (written by ask.js)
//   devices/*                 admin app push tokens (written by the app)
//   admin/settings            which events notify you (written by the app)
import { FieldPath, FieldValue, Timestamp } from 'firebase-admin/firestore'
import { db, messaging, usingEmulator } from '../lib/admin.js'
import { geoOf } from '../lib/geo.js'
import { flagOf, HOT, isBot, leadScore, localDay, parseAgent, sourceOf } from '../lib/visit.js'

const ID = /^[a-z0-9-]{8,48}$/i
const TYPES = new Set(['view', 'leave', 'click', 'ask', 'fit'])
const CLICK_KINDS = new Set(['email', 'whatsapp', 'phone', 'linkedin', 'github', 'cv', 'outbound'])
const MAX_BODY = 16_000
const MAX_EVENTS = 20

const DEFAULT_NOTIFY = { visit: true, returning: true, contact: true, cv: true, ask: true, fit: true, hotLead: true }

// The site posts here cross-origin (straight to the function URL), so allow any origin.
const ok = () => new Response(null, { status: 204, headers: { 'Access-Control-Allow-Origin': '*' } })
const str = (v, n) => (typeof v === 'string' ? v.slice(0, n) : '')

function cleanEvents(list) {
  if (!Array.isArray(list)) return []
  return list.slice(0, MAX_EVENTS).flatMap((e) => {
    if (!e || !TYPES.has(e.t)) return []
    const d = e.d && typeof e.d === 'object' ? e.d : {}
    const ev = { type: e.t, path: str(e.p, 200) || '/', clientAt: Number(e.at) || Date.now() }
    if (e.t === 'view') ev.title = str(d.title, 120)
    if (e.t === 'leave') {
      ev.path = str(d.path, 200) || ev.path
      ev.ms = Math.max(0, Math.min(Number(d.ms) || 0, 30 * 60 * 1000))
    }
    if (e.t === 'click') {
      if (!CLICK_KINDS.has(d.kind)) return []
      Object.assign(ev, { kind: d.kind, href: str(d.href, 200), label: str(d.label, 60) })
    }
    if (e.t === 'ask' || e.t === 'fit') {
      ev.text = str(d.text, e.t === 'fit' ? 2000 : 500).trim()
      if (!ev.text) return []
    }
    return [ev]
  })
}

/** Firestore map keys can't be empty; FieldPath handles "/", "." and friends. */
const key = (s) => String(s || 'unknown').slice(0, 120)

export async function POST(request) {
  try {
    return await handle(request)
  } catch (err) {
    console.error('[track]', err)
    return ok()
  }
}

async function handle(request) {
  const raw = await request.text().catch(() => '')
  if (!raw || raw.length > MAX_BODY) return ok()
  let body
  try {
    body = JSON.parse(raw)
  } catch {
    return ok()
  }
  const ua = request.headers.get('user-agent') || ''
  if (isBot(ua) || !ID.test(body.v || '') || !ID.test(body.s || '')) return ok()
  const events = cleanEvents(body.events)
  if (!events.length) return ok()

  const store = db()
  const now = Timestamp.now()
  const { day, hour } = localDay()
  const sessionRef = store.collection('sessions').doc(body.s)
  const visitorRef = store.collection('visitors').doc(body.v)
  const dailyRef = store.collection('daily').doc(day)

  // ── New session? create() fails if the doc already exists, so this is race-free.
  let isNew = false
  let session
  const first = body.first && typeof body.first === 'object' ? body.first : {}
  const geo = geoOf(request)
  const utm = first.utm && typeof first.utm === 'object' ? first.utm : {}
  const referrer = str(first.referrer, 300)
  const source = sourceOf(referrer, { source: str(utm.source, 40) })
  try {
    const visitorSnap = await visitorRef.get()
    const returning = visitorSnap.exists
    session = {
      visitorId: body.v,
      startedAt: now,
      lastSeen: now,
      ...geo,
      ...parseAgent(ua),
      referrer,
      source,
      utm: { source: str(utm.source, 80), medium: str(utm.medium, 80), campaign: str(utm.campaign, 80) },
      lang: str(first.lang, 20),
      tz: str(first.tz, 50),
      screen: str(first.screen, 20),
      landing: events[0].path,
      returning,
      visitNumber: (visitorSnap.data()?.visits || 0) + 1,
      views: 0,
      projectsViewed: 0,
      pages: [],
      engagedMs: 0,
      flags: {},
      score: 0,
      day,
    }
    await sessionRef.create(session)
    isNew = true

    const firstToday = visitorSnap.data()?.lastDay !== day
    const batch = store.batch()
    batch.set(
      visitorRef,
      {
        ...(returning ? {} : { firstSeen: now }),
        lastSeen: now,
        lastDay: day,
        visits: FieldValue.increment(1),
        country: geo.country,
        city: geo.city,
      },
      { merge: true },
    )
    batch.set(dailyRef, { day }, { merge: true })
    batch.update(
      dailyRef,
      'sessions', FieldValue.increment(1),
      'uniques', FieldValue.increment(firstToday ? 1 : 0),
      'returning', FieldValue.increment(returning ? 1 : 0),
      new FieldPath('sources', key(source)), FieldValue.increment(1),
      new FieldPath('countries', key(geo.country || '??')), FieldValue.increment(1),
      new FieldPath('devices', key(session.device)), FieldValue.increment(1),
      new FieldPath('browsers', key(session.browser)), FieldValue.increment(1),
      new FieldPath('hours', hour), FieldValue.increment(1),
    )
    await batch.commit()
  } catch (err) {
    if (err.code !== 6 /* ALREADY_EXISTS */) throw err
    session = (await sessionRef.get()).data()
  }

  // ── Apply the events. A transaction, so two hits arriving together don't overwrite
  // each other's counts (the session is re-read and recomputed if it changed meanwhile).
  const { before, after, firsts } = await store.runTransaction(async (tx) => {
    const current = (await tx.get(sessionRef)).data() || session
    const before = { ...current, flags: { ...(current.flags || {}) } }
    const after = { ...before, flags: { ...before.flags }, pages: [...(before.pages || [])] }
    const dailyUpdates = []
    const firsts = [] // events that happened for the first time this visit → notify

    for (const ev of events) {
      tx.set(sessionRef.collection('events').doc(), { ...ev, at: now })
      if (ev.type === 'view') {
        after.views += 1
        dailyUpdates.push('views', FieldValue.increment(1), new FieldPath('pages', key(ev.path)), FieldValue.increment(1))
        if (!after.pages.includes(ev.path) && after.pages.length < 60) {
          after.pages.push(ev.path)
          if (ev.path.startsWith('/projects/')) after.projectsViewed += 1
        }
      } else if (ev.type === 'leave') {
        after.engagedMs += ev.ms
        dailyUpdates.push('engagedMs', FieldValue.increment(ev.ms))
      } else {
        const flag = ev.type === 'click' ? ev.kind : ev.type
        if (!after.flags[flag]) firsts.push(ev)
        after.flags[flag] = true
        dailyUpdates.push(new FieldPath('actions', flag), FieldValue.increment(1))
      }
    }
    after.score = leadScore(after)
    tx.update(sessionRef, {
      lastSeen: now,
      views: after.views,
      pages: after.pages,
      projectsViewed: after.projectsViewed,
      engagedMs: after.engagedMs,
      flags: after.flags,
      score: after.score,
      lastPath: events.at(-1).path,
    })
    if (dailyUpdates.length) {
      tx.set(dailyRef, { day }, { merge: true })
      tx.update(dailyRef, ...dailyUpdates)
    }
    return { before, after, firsts }
  })

  await notify(store, { isNew, before, after, firsts, sessionId: body.s }).catch((err) =>
    console.error('[track] notify failed', err),
  )
  return ok()
}

// ── Push notifications ──────────────────────────────────────

function where(s) {
  const place = [s.city, s.country].filter(Boolean).join(', ')
  return `${flagOf(s.country)} ${place || 'Unknown location'}`.trim()
}

function messagesFor({ isNew, before, after, firsts }, prefs) {
  const out = []
  const from = after.source && after.source !== 'Direct' ? ` from ${after.source}` : ''
  const device = after.device === 'desktop' ? 'desktop' : after.device
  if (isNew && after.returning && prefs.returning) {
    out.push({ title: `Returning visitor (visit #${after.visitNumber})`, body: `${where(after)}${from} · ${device} · ${after.landing}` })
  } else if (isNew && prefs.visit) {
    out.push({ title: 'New visitor on your site', body: `${where(after)}${from} · ${device} · ${after.landing}` })
  }
  for (const ev of firsts) {
    if (ev.type === 'fit' && prefs.fit) out.push({ title: 'Job-fit check run 🎯', body: `${where(after)}: “${ev.text.slice(0, 140)}…”` })
    else if (ev.type === 'ask' && prefs.ask) out.push({ title: 'Someone asked your AI', body: `${where(after)}: “${ev.text.slice(0, 160)}”` })
    else if (ev.kind === 'cv' && prefs.cv) out.push({ title: 'CV downloaded 📄', body: `${where(after)}${from}` })
    else if (['email', 'whatsapp', 'phone', 'linkedin'].includes(ev.kind) && prefs.contact) {
      const what = { email: 'email', whatsapp: 'WhatsApp', phone: 'phone', linkedin: 'LinkedIn' }[ev.kind]
      out.push({ title: `Contact click: ${what} 📬`, body: `${where(after)} · viewed ${after.views} page${after.views === 1 ? '' : 's'}` })
    }
  }
  if (prefs.hotLead && before.score < HOT && after.score >= HOT && !firsts.length) {
    out.push({ title: `Hot lead 🔥 (score ${after.score})`, body: `${where(after)}${from} · ${after.projectsViewed} projects · ${Math.round(after.engagedMs / 60000)} min` })
  }
  return out
}

async function notify(store, ctx) {
  const settings = (await store.doc('admin/settings').get()).data() || {}
  const prefs = { ...DEFAULT_NOTIFY, ...(settings.notify || {}) }
  const msgs = messagesFor(ctx, prefs)
  if (!msgs.length) return
  const devices = (await store.collection('devices').get()).docs.filter((d) => d.get('token'))
  const tokens = devices.map((d) => d.get('token'))
  if (!tokens.length) return
  if (usingEmulator) {
    console.log('[track] would notify', tokens.length, 'device(s):', msgs)
    return
  }
  for (const m of msgs.slice(0, 2)) {
    const res = await messaging().sendEachForMulticast({
      tokens,
      notification: m,
      data: { sessionId: ctx.sessionId },
      android: { priority: 'high', notification: { channelId: 'visits', color: '#ff5b22' } },
    })
    // Forget tokens for uninstalled apps.
    await Promise.all(
      res.responses.map((r, i) =>
        r.error?.code === 'messaging/registration-token-not-registered' ? devices[i].ref.delete() : null,
      ),
    )
  }
}

export function GET() {
  return Response.json({ ok: true })
}
