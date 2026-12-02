import { Link } from 'react-router-dom'
import { recentBuild, projects } from '../data/content'
import Reveal from '../components/Reveal'
import { ArrowUpRight } from '../components/Icons'

export default function RecentBuild() {
  const project = projects.find((p) => p.slug === recentBuild.slug)
  return (
    <section className="section" style={{ paddingTop: 0 }}>
      <div className="container">
        <Reveal className="dark-card">
          <div className="build-grid">
            <div>
              <span className="pill-badge">{recentBuild.eyebrow}</span>
              <h2 className="h-section" style={{ marginTop: 22 }}>
                {recentBuild.heading}
                <br />
                <span className="muted-light">{recentBuild.headingMuted}</span>
              </h2>
              <p>{recentBuild.text}</p>
              <Link to={`/projects/${recentBuild.slug}`} className="btn btn-accent">Read the case study <span className="icon-box"><ArrowUpRight /></span></Link>
            </div>
            <div>
              <div className="metrics">
                {recentBuild.metrics.map((m) => (
                  <div className="metric" key={m.label}><b>{m.value}</b><span>{m.label}</span></div>
                ))}
              </div>
              {project && (
                <ul className="module-list">
                  {project.highlights.map((h) => <li key={h.title}><span><strong style={{ color: '#fff', fontWeight: 500 }}>{h.title}.</strong> {h.text}</span></li>)}
                </ul>
              )}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
