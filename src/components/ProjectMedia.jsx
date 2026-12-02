const palettes = [
  ['#ff7a45', '#1b0f0a'],
  ['#4b5cff', '#0c0f2a'],
  ['#14b8a6', '#04211d'],
  ['#e0457b', '#24060f'],
  ['#f2b43a', '#2a1a02'],
  ['#8b5cf6', '#150b2c'],
]

/** Shows the project screenshot, or a styled placeholder until you add one. */
export default function ProjectMedia({ project, index = 0 }) {
  if (project.image) {
    return <img src={project.image} alt={`${project.title} screenshot`} loading="lazy" />
  }
  const [p1, p2] = palettes[index % palettes.length]
  return (
    <div className="placeholder-art" style={{ '--p1': p1, '--p2': p2 }} role="img" aria-label={`${project.title} preview`}>
      <div className="mock">
        <div className="mock-bar"><i /><i /><i /></div>
        <div className="mock-body">
          <div>
            {project.title}
            <small>{project.category}</small>
          </div>
        </div>
      </div>
    </div>
  )
}
