import { Link } from 'react-router-dom'
import { projects } from '../data/content'
import ProjectCard from '../components/ProjectCard'
import Reveal from '../components/Reveal'
import { ArrowUpRight } from '../components/Icons'

export default function Work() {
  const list = projects.filter((p) => p.featured)
  return (
    <section id="work" className="section">
      <div className="container">
        <div className="section-head">
          <div>
            <span className="pill-badge soft">Selected work</span>
            <h2 className="h-section" style={{ marginTop: 18 }}>Problems I&apos;ve solved <span className="muted-light">with software.</span></h2>
            <p>Each project starts with a real problem. Here's what I built, who it helps, and how it works.</p>
          </div>
          <Link to="/projects" className="btn btn-light">All projects <ArrowUpRight /></Link>
        </div>
        <div className="project-grid">
          {list.map((p, i) => {
            // first card is wide; the last one is too when the rest don't pair up evenly
            const wide = i === 0 || (i === list.length - 1 && (list.length - 1) % 2 === 1)
            return (
            <Reveal key={p.slug} delay={(i % 2) * 100} style={{ display: 'flex' }} className={wide ? 'span-all' : ''}>
              <ProjectCard project={p} index={i} wide={wide} />
            </Reveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}
