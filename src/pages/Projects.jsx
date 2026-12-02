import { useMemo, useState, useEffect } from 'react'
import { projects } from '../data/content'
import ProjectCard from '../components/ProjectCard'
import Reveal from '../components/Reveal'

export default function Projects() {
  const categories = useMemo(() => ['All', ...new Set(projects.map((p) => p.category))], [])
  const [filter, setFilter] = useState('All')
  const list = filter === 'All' ? projects : projects.filter((p) => p.category === filter)

  useEffect(() => { document.title = 'Projects — Jumba Flavian' }, [])

  return (
    <section className="page-hero">
      <div className="container">
        <span className="pill-badge soft">All projects · {projects.length}</span>
        <h1 className="h-display" style={{ marginTop: 22 }}>Things I&apos;ve <span className="muted-light">built.</span></h1>
        <div className="filters" role="tablist">
          {categories.map((c) => (
            <button key={c} type="button" role="tab" aria-selected={filter === c} className={filter === c ? 'on' : ''} onClick={() => setFilter(c)}>{c}</button>
          ))}
        </div>
        <div className="project-grid">
          {list.map((p) => (
            <Reveal key={p.slug} style={{ display: 'flex' }}>
              <ProjectCard project={p} index={projects.indexOf(p)} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
