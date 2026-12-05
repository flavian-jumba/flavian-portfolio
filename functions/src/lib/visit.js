// Helpers for api/track.js: who/where/how a visit arrived, and how promising it looks.

const BOT = /bot|crawl|spider|slurp|preview|fetch|headless|lighthouse|pagespeed|monitor|uptime|curl|wget|python|axios|node-fetch|go-http|java\/|facebookexternalhit|whatsapp|telegram|discord|skype|embedly|vercel/i

export const isBot = (ua) => !ua || BOT.test(ua)

export function parseAgent(ua = '') {
  const device = /ipad|tablet|kindle|silk|(android(?!.*mobile))/i.test(ua) ? 'tablet' : /mobi|iphone|android/i.test(ua) ? 'mobile' : 'desktop'
  const os = /windows/i.test(ua)
    ? 'Windows'
    : /iphone|ipad|ipod/i.test(ua)
      ? 'iOS'
      : /mac os/i.test(ua)
        ? 'macOS'
        : /android/i.test(ua)
          ? 'Android'
          : /cros/i.test(ua)
            ? 'ChromeOS'
            : /linux/i.test(ua)
              ? 'Linux'
              : 'Other'
  const browser = /edg\//i.test(ua)
    ? 'Edge'
    : /opr\/|opera/i.test(ua)
      ? 'Opera'
      : /samsungbrowser/i.test(ua)
        ? 'Samsung Internet'
        : /firefox|fxios/i.test(ua)
          ? 'Firefox'
          : /chrome|crios/i.test(ua)
            ? 'Chrome'
            : /safari/i.test(ua)
              ? 'Safari'
              : 'Other'
  return { device, os, browser }
}

const SOURCES = [
  [/linkedin\.|lnkd\.in/, 'LinkedIn'],
  [/google\./, 'Google'],
  [/bing\./, 'Bing'],
  [/duckduckgo\./, 'DuckDuckGo'],
  [/github\.com/, 'GitHub'],
  [/(^|\.)x\.com|twitter\.|t\.co$/, 'X / Twitter'],
  [/facebook\.|fb\.me|messenger\./, 'Facebook'],
  [/instagram\./, 'Instagram'],
  [/whatsapp\./, 'WhatsApp'],
  [/chatgpt\.|openai\./, 'ChatGPT'],
  [/perplexity\./, 'Perplexity'],
  [/claude\.ai/, 'Claude'],
  [/upwork\./, 'Upwork'],
  [/reddit\./, 'Reddit'],
  [/youtube\.|youtu\.be/, 'YouTube'],
]

/** "LinkedIn", "Google", "example.com" or "Direct". UTM source wins when present. */
export function sourceOf(referrer, utm = {}) {
  if (utm.source) return String(utm.source).slice(0, 40)
  if (!referrer) return 'Direct'
  let host = ''
  try {
    host = new URL(referrer).hostname.replace(/^www\./, '')
  } catch {
    return 'Direct'
  }
  for (const [re, name] of SOURCES) if (re.test(host)) return name
  return host.slice(0, 60)
}

/** Nairobi calendar day and hour, so "today" matches your day. */
export function localDay(date = new Date(), timeZone = 'Africa/Nairobi') {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23' })
      .formatToParts(date)
      .map((p) => [p.type, p.value]),
  )
  return { day: `${parts.year}-${parts.month}-${parts.day}`, hour: parts.hour }
}

/**
 * Lead score: how likely this visit is someone who might hire you.
 * 12+ = hot, 6+ = warm. Kept in sync with scoreReasons in the admin app.
 */
export function leadScore(s) {
  const f = s.flags || {}
  let score = 0
  score += Math.min(s.views || 0, 6)
  score += Math.min(s.projectsViewed || 0, 4)
  if ((s.engagedMs || 0) >= 120_000) score += 3
  else if ((s.engagedMs || 0) >= 30_000) score += 1
  if (s.returning) score += 3
  if (s.source === 'LinkedIn' || s.source === 'Upwork') score += 2
  if (f.ask) score += 3
  if (f.fit) score += 8
  if (f.cv) score += 5
  if (f.linkedin || f.github) score += 2
  if (f.email || f.whatsapp || f.phone) score += 10
  return score
}

export const HOT = 12

const FLAG_EMOJI_BASE = 0x1f1e6 - 65
export const flagOf = (cc) =>
  cc && /^[A-Z]{2}$/.test(cc) ? String.fromCodePoint(...[...cc].map((c) => FLAG_EMOJI_BASE + c.charCodeAt(0))) : ''
