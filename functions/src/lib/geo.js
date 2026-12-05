// Visitor country / region / city from the request headers the platform adds.
// Google's front end sets X-AppEngine-* on Cloud Functions; Vercel and Cloudflare headers are
// read too so the same code works anywhere. The IP address itself is never stored.

const titleCase = (s) => s.replace(/\b\w/g, (c) => c.toUpperCase())

function header(request, name) {
  const v = request.headers.get(name)
  if (!v || v === '?' || v === 'ZZ') return ''
  try {
    return decodeURIComponent(v)
  } catch {
    return v
  }
}

export function geoOf(request) {
  const country = (header(request, 'x-appengine-country') || header(request, 'x-vercel-ip-country') || header(request, 'cf-ipcountry')).toUpperCase()
  const region = header(request, 'x-appengine-region') || header(request, 'x-vercel-ip-country-region')
  const city = header(request, 'x-appengine-city') || header(request, 'x-vercel-ip-city')
  return { country, region: region.toUpperCase(), city: city ? titleCase(city) : '' }
}

/** First address in X-Forwarded-For — only used in memory for rate limiting. */
export const clientIp = (request) =>
  (request.headers.get('x-forwarded-for') || '').split(',')[0].trim() || request.headers.get('x-real-ip') || 'unknown'
