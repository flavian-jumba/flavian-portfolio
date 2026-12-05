// Privacy-friendly visit tracking for the admin app's Insights tab.
//
// - No cookies and no IP addresses stored: an anonymous random id in localStorage tells
//   returning visitors apart, and a per-tab session id groups one visit.
// - Respects Do Not Track / Global Privacy Control.
// - Visit the site once with ?notrack=1 on each of your own devices so your visits are
//   ignored (?notrack=0 undoes it).
//
// Events go to the trackVisitV1 Cloud Function (functions/src/handlers/track.js), which adds the
// country/city from Google's headers, stores them in Firestore and sends push alerts to the admin app.

// Straight to the function, not through Hosting's /api/track rewrite: Hosting drops the
// X-AppEngine-Country/City headers that give each visit its location.
const ENDPOINT = import.meta.env.DEV ? '/api/track' : 'https://us-central1-flavianportfolio.cloudfunctions.net/trackVisitV1'
const VISITOR_KEY = 'pt:vid'
const SESSION_KEY = 'pt:sid'
const SESSION_SEEN_KEY = 'pt:seen'
const OPT_OUT_KEY = 'pt:notrack'
const SESSION_IDLE_MS = 30 * 60 * 1000

const store = (s) => {
  try {
    return s === 'local' ? window.localStorage : window.sessionStorage
  } catch {
    return null
  }
}
const randomId = () =>
  (crypto.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`).replace(/[^a-z0-9-]/gi, '')

function optedOut() {
  const params = new URLSearchParams(window.location.search)
  if (params.get('notrack') === '1') store('local')?.setItem(OPT_OUT_KEY, '1')
  if (params.get('notrack') === '0') store('local')?.removeItem(OPT_OUT_KEY)
  if (store('local')?.getItem(OPT_OUT_KEY) === '1') return true
  return navigator.doNotTrack === '1' || navigator.globalPrivacyControl === true
}

let disabled = true
let visitorId = ''
let sessionId = ''
let firstHit = null // referrer + campaign, sent with the first event of a session
let queue = []
let page = null // { path, since, visibleMs }

function ids() {
  const local = store('local')
  const session = store('session')
  visitorId = local?.getItem(VISITOR_KEY) || randomId()
  local?.setItem(VISITOR_KEY, visitorId)

  const lastSeen = Number(session?.getItem(SESSION_SEEN_KEY) || 0)
  sessionId = session?.getItem(SESSION_KEY)
  if (!sessionId || Date.now() - lastSeen > SESSION_IDLE_MS) {
    sessionId = randomId()
    session?.setItem(SESSION_KEY, sessionId)
    const params = new URLSearchParams(window.location.search)
    const utm = {}
    for (const k of ['utm_source', 'utm_medium', 'utm_campaign']) if (params.get(k)) utm[k.slice(4)] = params.get(k).slice(0, 80)
    firstHit = {
      referrer: document.referrer && !document.referrer.startsWith(window.location.origin) ? document.referrer.slice(0, 300) : '',
      utm,
      lang: navigator.language,
      tz: Intl.DateTimeFormat().resolvedOptions().timeZone,
      screen: `${window.screen.width}x${window.screen.height}`,
    }
  }
}

function send({ beacon = false } = {}) {
  if (disabled || !queue.length) return
  store('session')?.setItem(SESSION_SEEN_KEY, String(Date.now()))
  const body = JSON.stringify({ v: visitorId, s: sessionId, ...(firstHit ? { first: firstHit } : {}), events: queue })
  queue = []
  firstHit = null
  // text/plain keeps it a "simple" request; the endpoint parses JSON either way.
  const blob = new Blob([body], { type: 'text/plain' })
  if (beacon && navigator.sendBeacon?.(ENDPOINT, blob)) return
  fetch(ENDPOINT, { method: 'POST', body: blob, keepalive: true }).catch(() => {})
}

function push(type, data, opts) {
  if (disabled) return
  queue.push({ t: type, p: window.location.pathname, at: Date.now(), ...(data ? { d: data } : {}) })
  send(opts)
}

// Time actually spent looking at the current page (tab visible).
function endPage({ beacon = false } = {}) {
  if (!page) return
  const ms = page.visibleMs + (document.visibilityState === 'visible' ? Date.now() - page.since : 0)
  if (ms > 1000) push('leave', { path: page.path, ms: Math.round(ms) }, { beacon })
  page = null
}

/** Call on every route change. */
export function trackPageView(path) {
  if (disabled) return
  endPage()
  page = { path, since: Date.now(), visibleMs: 0 }
  push('view', { title: document.title.slice(0, 120) })
}

/** This visit's id, so an AI conversation can be linked to the visit (empty if not tracking). */
export const currentSessionId = () => (disabled ? '' : sessionId)

/** Ask-AI chat question or job-fit check. */
export function trackAsk(mode, text) {
  push(mode === 'fit' ? 'fit' : 'ask', { text: String(text || '').slice(0, mode === 'fit' ? 2000 : 500) })
}

function linkKind(a) {
  const href = a.getAttribute('href') || ''
  if (href.startsWith('mailto:')) return 'email'
  if (href.startsWith('tel:')) return 'phone'
  if (/wa\.me|whatsapp\.com/.test(href)) return 'whatsapp'
  if (/linkedin\.com/.test(href)) return 'linkedin'
  if (/github\.com/.test(href)) return 'github'
  if (/\.pdf($|\?)/i.test(href) || /cv/i.test(href)) return 'cv'
  if (/^https?:/.test(href) && !href.startsWith(window.location.origin)) return 'outbound'
  return null
}

export function initTracking() {
  disabled = optedOut()
  if (disabled) return
  ids()

  document.addEventListener(
    'click',
    (e) => {
      const a = e.target.closest?.('a[href]')
      const kind = a && linkKind(a)
      if (kind) push('click', { kind, href: a.href.slice(0, 200), label: (a.textContent || a.getAttribute('aria-label') || '').trim().slice(0, 60) })
    },
    { capture: true },
  )

  document.addEventListener('visibilitychange', () => {
    if (!page) return
    if (document.visibilityState === 'hidden') {
      page.visibleMs += Date.now() - page.since
      const path = page.path
      const ms = page.visibleMs
      if (ms > 1000) push('leave', { path, ms: Math.round(ms) }, { beacon: true })
      page.visibleMs = 0
    } else {
      page.since = Date.now()
    }
  })
  window.addEventListener('pagehide', () => endPage({ beacon: true }))
}
