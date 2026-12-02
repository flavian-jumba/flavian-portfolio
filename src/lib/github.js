import { useEffect, useState } from 'react'

/*
  Live GitHub data, fetched in the visitor's browser (no token, no backend).
  - Profile + repos + latest commits: GitHub REST API (60 requests/hour per visitor IP).
  - Contribution calendar: github-contributions-api.jogruber.de (reads your public profile graph).
  Results are cached in localStorage so a visitor uses ~6 requests at most every 10 minutes.
*/

const TTL = 10 * 60 * 1000
const COMMIT_REPOS = 5
const GH = 'https://api.github.com'

async function getJSON(url) {
  const res = await fetch(url, { headers: { Accept: 'application/vnd.github+json' } })
  if (!res.ok) throw new Error(`${res.status} ${url}`)
  return res.json()
}

function streaks(days) {
  let longest = 0
  let run = 0
  for (const d of days) {
    run = d.count > 0 ? run + 1 : 0
    longest = Math.max(longest, run)
  }
  // current streak: walk back from today; an empty "today" doesn't break it yet
  let i = days.length - 1
  if (i >= 0 && days[i].count === 0) i--
  let current = 0
  while (i >= 0 && days[i].count > 0) {
    current++
    i--
  }
  return { current, longest }
}

async function load(user) {
  const [profile, repos, calendar] = await Promise.all([
    getJSON(`${GH}/users/${user}`),
    getJSON(`${GH}/users/${user}/repos?sort=pushed&per_page=100`),
    fetch(`https://github-contributions-api.jogruber.de/v4/${user}?y=last`).then((r) => (r.ok ? r.json() : null)).catch(() => null),
  ])

  const own = repos.filter((r) => !r.fork)
  const recent = [...own].sort((a, b) => new Date(b.pushed_at) - new Date(a.pushed_at))

  const commitLists = await Promise.all(
    recent.filter((r) => r.size > 0).slice(0, COMMIT_REPOS).map((repo) =>
      getJSON(`${GH}/repos/${repo.full_name}/commits?per_page=6&author=${user}`)
        .then((list) => list.map((c) => ({
          sha: c.sha.slice(0, 7),
          message: c.commit.message.split('\n')[0],
          date: c.commit.author?.date ?? c.commit.committer?.date,
          url: c.html_url,
          repo: repo.name,
        })))
        .catch(() => []),
    ),
  )
  const commits = commitLists.flat().sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 9)

  const langCount = {}
  own.forEach((r) => { if (r.language) langCount[r.language] = (langCount[r.language] || 0) + 1 })
  const langTotal = Object.values(langCount).reduce((a, b) => a + b, 0) || 1
  const languages = Object.entries(langCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([name, n]) => ({ name, n, pct: Math.round((n / langTotal) * 100) }))

  const days = calendar?.contributions ?? []
  const best = days.reduce((m, d) => (d.count > (m?.count ?? 0) ? d : m), null)

  return {
    fetchedAt: Date.now(),
    profile: { avatar: profile.avatar_url, url: profile.html_url, publicRepos: profile.public_repos, followers: profile.followers, since: profile.created_at },
    ownRepos: own.length,
    recentRepos: recent.slice(0, 5).map((r) => ({ name: r.name, url: r.html_url, language: r.language, pushed: r.pushed_at })),
    commits,
    languages,
    days,
    total: calendar?.total?.lastYear ?? days.reduce((a, d) => a + d.count, 0),
    activeDays: days.filter((d) => d.count > 0).length,
    best,
    ...streaks(days),
  }
}

export function useGitHub(user) {
  const key = `gh-cache:${user}`
  const [state, setState] = useState(() => {
    try {
      const cached = JSON.parse(localStorage.getItem(key))
      return { data: cached, error: null }
    } catch {
      return { data: null, error: null }
    }
  })

  useEffect(() => {
    if (!user) return
    let cancelled = false

    const refresh = (force = false) => {
      let cached = null
      try { cached = JSON.parse(localStorage.getItem(key)) } catch { /* ignore */ }
      if (!force && cached && Date.now() - cached.fetchedAt < TTL) {
        setState({ data: cached, error: null })
        return
      }
      load(user)
        .then((data) => {
          if (cancelled) return
          try { localStorage.setItem(key, JSON.stringify(data)) } catch { /* storage full */ }
          setState({ data, error: null })
        })
        // keep showing the last good data if GitHub rate-limits us
        .catch((error) => !cancelled && setState((s) => ({ data: s.data, error })))
    }

    refresh()
    const id = setInterval(refresh, TTL)
    const onFocus = () => refresh()
    window.addEventListener('focus', onFocus)
    return () => {
      cancelled = true
      clearInterval(id)
      window.removeEventListener('focus', onFocus)
    }
  }, [user, key])

  return state
}

export function timeAgo(iso) {
  if (!iso) return ''
  const s = Math.max(1, Math.round((Date.now() - new Date(iso)) / 1000))
  const steps = [[60, 's'], [60, 'm'], [24, 'h'], [7, 'd'], [4.35, 'w'], [12, 'mo'], [Infinity, 'y']]
  let v = s
  for (const [size, unit] of steps) {
    if (v < size) return `${Math.floor(v)}${unit} ago`
    v /= size
  }
  return ''
}
