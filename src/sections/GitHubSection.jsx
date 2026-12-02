import { useEffect, useMemo, useRef, useState } from 'react'
import { profile } from '../data/content'
import { useGitHub, timeAgo } from '../lib/github'
import Reveal from '../components/Reveal'
import { ArrowUpRight } from '../components/Icons'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const LANG_COLORS = ['var(--accent)', '#0e0f11', '#6b7280', '#c2410c', '#a8a29e', '#fdba74']

/** Starts work only once the element has scrolled into view. */
function useInView() {
  const ref = useRef(null)
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setInView(true), io.disconnect()), { threshold: 0.2 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return [ref, inView]
}

function CountUp({ value, run }) {
  const [n, setN] = useState(0)
  useEffect(() => {
    if (!run || typeof value !== 'number') return
    const start = Date.now()
    const id = setInterval(() => {
      const p = Math.min(1, (Date.now() - start) / 1200)
      setN(Math.round(value * (1 - Math.pow(1 - p, 3))))
      if (p === 1) clearInterval(id)
    }, 16)
    return () => clearInterval(id)
  }, [value, run])
  return typeof value === 'number' ? n : '—'
}

function Heatmap({ days, run }) {
  const [tip, setTip] = useState(null)
  const { weeks, months } = useMemo(() => {
    if (!days.length) return { weeks: [], months: [] }
    const first = new Date(days[0].date + 'T00:00:00')
    const padded = [...Array(first.getDay()).fill(null), ...days]
    const w = []
    for (let i = 0; i < padded.length; i += 7) w.push(padded.slice(i, i + 7))
    const m = []
    let last = -1
    w.forEach((week, i) => {
      const d = week.find(Boolean)
      if (!d) return
      const month = new Date(d.date + 'T00:00:00').getMonth()
      if (month !== last) {
        if (i < w.length - 2) m.push({ i, label: MONTHS[month] })
        last = month
      }
    })
    // drop a label that would collide with the next one (e.g. a partial first month)
    const spaced = m.filter((x, k) => !m[k + 1] || m[k + 1].i - x.i >= 3)
    return { weeks: w, months: spaced }
  }, [days])

  if (!weeks.length) return <div className="heat-skeleton" />

  return (
    <div className="heat-scroll">
      <div className="heat" style={{ '--weeks': weeks.length }}>
        <div className="heat-months">
          {months.map((m) => <span key={m.i} style={{ gridColumn: m.i + 1 }}>{m.label}</span>)}
        </div>
        <div className="heat-days"><span /><span>Mon</span><span /><span>Wed</span><span /><span>Fri</span><span /></div>
        <div className={`heat-grid ${run ? 'run' : ''}`} onMouseLeave={() => setTip(null)}>
          {weeks.map((week, wi) =>
            Array.from({ length: 7 }, (_, di) => {
              const d = week[di]
              if (!d) return <i key={`${wi}-${di}`} className="empty" style={{ gridColumn: wi + 1, gridRow: di + 1 }} />
              return (
                <i
                  key={d.date}
                  data-l={d.level}
                  style={{ gridColumn: wi + 1, gridRow: di + 1, '--w': wi }}
                  onMouseEnter={(e) => {
                    const r = e.currentTarget.getBoundingClientRect()
                    const p = e.currentTarget.closest('.heat-scroll').getBoundingClientRect()
                    setTip({ x: r.left - p.left + r.width / 2, y: r.top - p.top, d })
                  }}
                />
              )
            }),
          )}
        </div>
      </div>
      {tip && (
        <div className="heat-tip" style={{ left: tip.x, top: tip.y }}>
          <b>{tip.d.count || 'No'} contribution{tip.d.count === 1 ? '' : 's'}</b>{' '}
          on {new Date(tip.d.date + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
        </div>
      )}
    </div>
  )
}

function CommitFeed({ commits, fetchedAt, run, error }) {
  const [, force] = useState(0)
  useEffect(() => {
    const id = setInterval(() => force((x) => x + 1), 30000) // keep "x ago" fresh
    return () => clearInterval(id)
  }, [])

  return (
    <div className="terminal">
      <div className="term-bar">
        <span className="term-dots"><i /><i /><i /></span>
        <span className="term-title">~/{profile.github} — git log --oneline</span>
        <span className="term-live"><span className="live-dot" /> {error && !commits?.length ? 'offline' : 'live'}</span>
      </div>
      <div className="term-body">
        <div className="term-cmd"><span className="prompt">$</span> git log --all --author={profile.github} -n {commits?.length || 9}</div>
        {!commits && <div className="term-line muted">fetching commits…</div>}
        {commits?.length === 0 && <div className="term-line muted">{error ? 'GitHub is rate-limiting right now — try again shortly.' : 'No public commits yet.'}</div>}
        {commits?.map((c, i) => (
          <a
            key={c.sha + c.repo}
            href={c.url}
            target="_blank"
            rel="noreferrer"
            className={`term-line ${run ? 'show' : ''}`}
            style={{ '--i': i }}
          >
            <span className="sha">{c.sha}</span>
            <span className="msg">{c.message}</span>
            <span className="repo">{c.repo}</span>
            <span className="ago">{timeAgo(c.date)}</span>
          </a>
        ))}
        {commits?.length > 0 && <div className="term-cmd caret-line"><span className="prompt">$</span> <span className="caret" /></div>}
      </div>
      <div className="term-foot">
        {fetchedAt ? `Synced ${timeAgo(new Date(fetchedAt).toISOString())} · auto-refreshes every 10 min` : 'Connecting to GitHub…'}
      </div>
    </div>
  )
}

export default function GitHubSection() {
  const user = profile.github
  const { data, error } = useGitHub(user)
  const [ref, inView] = useInView()

  if (!user) return null

  const stats = [
    [data?.profile.publicRepos, 'Public repositories'],
    [data?.total, 'Contributions · last year'],
    [data?.activeDays, 'Active days · last year'],
    [data?.longest, 'Longest streak · days'],
  ]

  return (
    <section id="github" className="section" ref={ref}>
      <div className="container">
        <div className="section-head">
          <div>
            <span className="pill-badge soft"><span className="live-dot" /> Open work · @{user}</span>
            <h2 className="h-section" style={{ marginTop: 18 }}>Building <span className="muted-light">in public.</span></h2>
            <p>Live from my GitHub. Every coloured square is a day I wrote code, and the feed shows what I've been working on lately.</p>
          </div>
          <a href={`https://github.com/${user}`} target="_blank" rel="noreferrer" className="btn btn-light">View GitHub profile <ArrowUpRight /></a>
        </div>

        <Reveal className="gh-stats">
          {stats.map(([v, l]) => (
            <div className="gh-stat" key={l}>
              <b><CountUp value={v} run={inView} /></b>
              <span>{l}</span>
            </div>
          ))}
        </Reveal>

        <Reveal className="gh-panel heat-panel" delay={80}>
          <div className="heat-head">
            <div>
              <span className="eyebrow" style={{ color: 'var(--muted)' }}>Contribution activity</span>
              <h4>{data ? `${data.total} contributions in the last year` : 'Loading activity…'}</h4>
            </div>
            {data?.best && (
              <div className="heat-best">
                Best day <b>{data.best.count}</b> · {new Date(data.best.date + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
                {data.current > 1 && <><span className="sep" /> Current streak <b>{data.current} days</b></>}
              </div>
            )}
          </div>
          <Heatmap days={data?.days ?? []} run={inView} />
          <div className="heat-legend">
            <span>Less</span>
            {[0, 1, 2, 3, 4].map((l) => <i key={l} data-l={l} />)}
            <span>More</span>
          </div>
        </Reveal>

        <div className="gh-row">
          <Reveal delay={120} style={{ minWidth: 0 }}>
            <CommitFeed commits={data?.commits} fetchedAt={data?.fetchedAt} run={inView} error={error} />
          </Reveal>
          <Reveal className="gh-panel gh-side" delay={180}>
            <div className="gh-me">
              {data?.profile.avatar && <img src={data.profile.avatar} alt="" width="52" height="52" />}
              <div>
                <strong>@{user}</strong>
                <small>{data ? `${data.ownRepos} original repos · since ${new Date(data.profile.since).getFullYear()}` : '…'}</small>
              </div>
            </div>

            <span className="eyebrow" style={{ color: 'var(--muted)' }}>Languages</span>
            <div className="lang-bar">
              {data?.languages.map((l, i) => <span key={l.name} style={{ width: `${l.pct}%`, background: LANG_COLORS[i] }} title={`${l.name} ${l.pct}%`} />)}
            </div>
            <ul className="lang-list">
              {data?.languages.map((l, i) => (
                <li key={l.name}><i style={{ background: LANG_COLORS[i] }} />{l.name}<small>{l.pct}%</small></li>
              ))}
            </ul>

            <span className="eyebrow" style={{ color: 'var(--muted)', marginTop: 8 }}>Recently pushed</span>
            <ul className="gh-repos">
              {data?.recentRepos.map((r, i) => (
                <li key={r.name}>
                  <a href={r.url} target="_blank" rel="noreferrer">
                    <small>{String(i + 1).padStart(2, '0')}</small>
                    <span>{r.name}</span>
                    <small className="when">{timeAgo(r.pushed)}</small>
                  </a>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
