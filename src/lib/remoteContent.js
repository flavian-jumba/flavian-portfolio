// Loads the content edited in the admin app from Firestore and applies it over the
// defaults in src/data/content.js. Uses the Firestore REST API directly, so the site
// ships no Firebase SDK. If Firestore is unreachable the site simply shows the defaults.

import { applyContent } from '../data/content'

const PROJECT_ID = 'flavianportfolio'
// Public web API key — safe in the browser; access is limited by firestore.rules.
const API_KEY = 'AIzaSyC8vlDZn44PEOHw9ThVKxVzggetDiYOtr8'
const BASE = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents`
const CACHE_KEY = 'portfolio:content:v1'
const FIRST_VISIT_WAIT_MS = 2500

function decode(v) {
  if ('stringValue' in v) return v.stringValue
  if ('integerValue' in v) return Number(v.integerValue)
  if ('doubleValue' in v) return v.doubleValue
  if ('booleanValue' in v) return v.booleanValue
  if ('timestampValue' in v) return v.timestampValue
  if ('arrayValue' in v) return (v.arrayValue.values || []).map(decode)
  if ('mapValue' in v) return decodeFields(v.mapValue.fields)
  return null
}
const decodeFields = (fields = {}) => Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, decode(v)]))
const docId = (doc) => doc.name.split('/').pop()

async function fetchRemote() {
  const [siteRes, projectRes] = await Promise.all([
    fetch(`${BASE}/site?pageSize=100&key=${API_KEY}`),
    fetch(`${BASE}:runQuery?key=${API_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        structuredQuery: {
          from: [{ collectionId: 'projects' }],
          where: { fieldFilter: { field: { fieldPath: 'published' }, op: 'EQUAL', value: { booleanValue: true } } },
        },
      }),
    }),
  ])
  if (!siteRes.ok || !projectRes.ok) throw new Error(`Firestore ${siteRes.status}/${projectRes.status}`)

  const content = {}
  for (const doc of (await siteRes.json()).documents || []) {
    const { data } = decodeFields(doc.fields)
    if (data !== undefined) content[docId(doc)] = data
  }

  const projects = (await projectRes.json())
    .filter((row) => row.document)
    .map((row) => ({ ...decodeFields(row.document.fields), slug: docId(row.document) }))
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
  // Once anything has been imported, Firestore owns the project list (even if every project is a draft).
  if (projects.length || Object.keys(content).length) content.projects = projects

  return content
}

function readCache() {
  try {
    return JSON.parse(localStorage.getItem(CACHE_KEY))
  } catch {
    return null
  }
}

/**
 * Applies content, then calls render(). Returning visitors get the cached copy instantly and
 * the fresh copy is swapped in (render() again) only if it changed. First-time visitors wait
 * up to FIRST_VISIT_WAIT_MS for Firestore before falling back to the defaults.
 */
export async function loadContent(render) {
  const fresh = fetchRemote().then((content) => {
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify(content))
    } catch {
      // storage full or blocked — fine, just no cache
    }
    return content
  })

  let shown = readCache()
  if (!shown) {
    const timeout = new Promise((resolve) => setTimeout(resolve, FIRST_VISIT_WAIT_MS, null))
    shown = await Promise.race([fresh.catch(() => null), timeout])
  }
  applyContent(shown || {})
  render()

  try {
    const latest = await fresh
    if (JSON.stringify(latest) !== JSON.stringify(shown)) {
      applyContent(latest)
      render()
    }
  } catch (err) {
    if (import.meta.env.DEV) console.warn('[content] using built-in content:', err.message)
  }
}
