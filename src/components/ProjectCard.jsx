import { Link } from 'react-router-dom'
import ProjectMedia from './ProjectMedia'
import { ArrowUpRight } from './Icons'

export default function ProjectCard({ project, index, wide = false }) {
  const to = `/projects/${project.slug}`
  return (
    <article className={`project-card ${wide ? 'wide' : ''}`}>
      <Link to={to} className="project-media" tabIndex={-1} aria-hidden="true">
        <ProjectMedia project={project} index={index} />
      </Link>
      <div className="project-body">
        <div className="project-meta">
          <span>{String(index + 1).padStart(2, '0')} · {project.category}</span>
          <span>{project.date}</span>
        </div>
        <h3><Link to={to}>{project.title}</Link></h3>
        <p>{project.summary}</p>
        <div className="tags">
          {project.stack.slice(0, 4).map((t) => <span className="tag" key={t}>{t}</span>)}
        </div>
        <Link to={to} className="link-arrow">View project <ArrowUpRight /></Link>
      </div>
    </article>
  )
}
