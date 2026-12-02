import { stats, statsQuote, marquee } from '../data/content'
import { Asterisk } from '../components/Icons'
import Reveal from '../components/Reveal'

export function Stats() {
  return (
    <section aria-label="Highlights">
      <div className="container">
        <Reveal className="stats">
          {stats.map((s) => (
            <div className="stat" key={s.label}>
              <b>{s.value}</b>
              <span>{s.label}</span>
            </div>
          ))}
          <p className="stats-quote">{statsQuote}</p>
        </Reveal>
      </div>
    </section>
  )
}

export function Marquee() {
  const row = [...marquee, ...marquee]
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee-track">
        {[0, 1].map((k) => (
          <div className="marquee-item" key={k}>
            {row.map((w, i) => (
              <span key={i} style={{ display: 'contents' }}>
                <span>{w}</span>
                <Asterisk />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
