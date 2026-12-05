import { stack } from '../data/content'
import Reveal from '../components/Reveal'

export default function Stack() {
  return (
    <section id="stack" className="section">
      <div className="container">
        <div className="section-head">
          <div>
            <span className="pill-badge soft">Technologies</span>
            <h2 className="h-section" style={{ marginTop: 18 }}>The tools <span className="muted-light">I picked up along the way.</span></h2>
            <p>Most of these I taught myself, one project at a time. These are the ones I reach for today.</p>
          </div>
        </div>
        <div className="stack-grid">
          {stack.map((group, i) => (
            <Reveal className="stack-card" key={group.title} delay={(i % 3) * 80}>
              <header>
                <h3><span style={{ color: 'var(--muted)', fontWeight: 400, marginRight: 8 }}>{String(i + 1).padStart(2, '0')}</span>{group.title}</h3>
                <span>{group.tools.length} tools</span>
              </header>
              <ul>
                {group.tools.map(({ name, note }) => <li key={name}>{name}<span>{note}</span></li>)}
              </ul>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
