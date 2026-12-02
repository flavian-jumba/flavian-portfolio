import { useEffect, useState, useCallback } from 'react'
import { Link, useParams } from 'react-router-dom'
import { projects } from '../data/content'
import ProjectMedia from '../components/ProjectMedia'
import Reveal from '../components/Reveal'
import NotFound from './NotFound'
import { ArrowLeft, ArrowUpRight } from '../components/Icons'

function Gallery({ items, type }) {
  const [open, setOpen] = useState(null)
  const close = useCallback(() => setOpen(null), [])
  const step = useCallback((d) => setOpen((i) => (i + d + items.length) % items.length), [items.length])

  useEffect(() => {
    if (open === null) return
    const onKey = (e) => {
      if (e.key === 'Escape') close()
      if (e.key === 'ArrowRight') step(1)
      if (e.key === 'ArrowLeft') step(-1)
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open, close, step])

  return (
    <>
      <div className={`gallery ${type}`}>
        {items.map((g, i) => (
          <Reveal key={g.src} delay={(i % 3) * 60}>
            <button type="button" className="gallery-item" onClick={() => setOpen(i)} aria-label={`Enlarge: ${g.caption}`}>
              <img src={g.src} alt={g.caption} loading="lazy" />
            </button>
            {type === 'browser' && <p className="gallery-cap">{g.caption}</p>}
          </Reveal>
        ))}
      </div>
      {open !== null && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label={items[open].caption} onClick={close}>
          <img src={items[open].src} alt={items[open].caption} className={type} onClick={(e) => e.stopPropagation()} />
          <div className="lightbox-bar" onClick={(e) => e.stopPropagation()}>
            <button type="button" onClick={() => step(-1)} aria-label="Previous">←</button>
            <span>{items[open].caption} · {open + 1}/{items.length}</span>
            <button type="button" onClick={() => step(1)} aria-label="Next">→</button>
            <button type="button" onClick={close} aria-label="Close">✕</button>
          </div>
        </div>
      )}
    </>
  )
}

export default function ProjectDetail() {
  const { slug } = useParams()
  const index = projects.findIndex((p) => p.slug === slug)
  const project = projects[index]

  useEffect(() => {
    if (project) document.title = `${project.title} — Jumba Flavian`
  }, [project])

  if (!project) return <NotFound />
  const next = projects[(index + 1) % projects.length]

  return (
    <article className="page-hero">
      <div className="container">
        <Link to="/projects" className="back-link"><ArrowLeft /> All projects</Link>
        <div className="project-meta" style={{ marginBottom: 18 }}>
          <span>{project.category} · {project.client}</span>
        </div>
        <h1 className="h-display" style={{ maxWidth: 980 }}>{project.title}</h1>

        <Reveal className="detail-media">
          <ProjectMedia project={project} index={index} />
        </Reveal>

        <div className="detail-grid">
          <div>
            <p className="lead">{project.summary}</p>
            <h2 className="eyebrow" style={{ color: 'var(--muted)', marginBottom: 12 }}>How it works</h2>
            <p className="detail-body">{project.overview}</p>
            <h2 className="eyebrow" style={{ color: 'var(--muted)', marginBottom: 16 }}>What it does</h2>
            <div className="highlights">
              {project.highlights.map((h, i) => (
                <Reveal className="highlight" key={h.title} delay={i * 60}>
                  <span className="n">{String(i + 1).padStart(2, '0')}</span>
                  <div><h4>{h.title}</h4><p>{h.text}</p></div>
                </Reveal>
              ))}
            </div>
          </div>
          <aside className="facts">
            <dl>
              <div><dt>Client</dt><dd>{project.client}</dd></div>
              <div><dt>Date</dt><dd>{project.date}</dd></div>
              <div><dt>Location</dt><dd>{project.location}</dd></div>
              <div><dt>Type</dt><dd>{project.category}</dd></div>
            </dl>
            <div className="tags" style={{ padding: '4px 0 18px' }}>
              {project.stack.map((t) => <span className="tag" key={t}>{t}</span>)}
            </div>
            {project.links.length > 0 && <div className="links">
              {project.links.map((l) => (
                <a key={l.label} href={l.url || undefined} target="_blank" rel="noreferrer" aria-disabled={!l.url} className="btn btn-light btn-sm">
                  {l.label}{!l.url && ' (coming soon)'} <ArrowUpRight width={14} height={14} />
                </a>
              ))}
            </div>}
          </aside>
        </div>

        {project.gallery?.length > 0 && (
          <section className="gallery-wrap">
            <h2 className="eyebrow" style={{ color: 'var(--muted)', marginBottom: 18 }}>Screens</h2>
            <Gallery items={project.gallery} type={project.galleryType || 'browser'} />
          </section>
        )}

        <Link to={`/projects/${next.slug}`} className="next-project">
          <div><small>Next project</small><strong>{next.title}</strong></div>
          <ArrowUpRight width={28} height={28} />
        </Link>
      </div>
    </article>
  )
}
