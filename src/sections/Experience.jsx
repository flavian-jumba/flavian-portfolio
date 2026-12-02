import { experience } from '../data/content'
import Reveal from '../components/Reveal'

export default function Experience() {
  return (
    <section id="experience" className="section">
      <div className="container exp-grid">
        <div className="exp-sticky">
          <span className="pill-badge soft">The journey</span>
          <h2 className="h-section" style={{ marginTop: 18 }}>From one website <span className="muted-light">to full systems.</span></h2>
          <p>Every role taught me something new — usually something I had to learn online, on the job. Remote teams in the US and hybrid teams in Nairobi.</p>
        </div>
        <div className="timeline">
          {experience.map((job, i) => (
            <Reveal className="t-item" key={job.org} delay={i * 60}>
              <div className="t-top"><span>{job.period}</span><span>{job.place}</span></div>
              <h3>{job.role}</h3>
              <div className="t-org">{job.org}</div>
              <ul>{job.points.map((p) => <li key={p}>{p}</li>)}</ul>
              <div className="tags">{job.skills.map((s) => <span className="tag" key={s}>{s}</span>)}</div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
