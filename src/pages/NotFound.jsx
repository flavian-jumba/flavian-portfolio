import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <section className="page-hero" style={{ minHeight: '60vh' }}>
      <div className="container">
        <span className="pill-badge soft">404</span>
        <h1 className="h-display" style={{ marginTop: 22 }}>Page not <span className="muted-light">found.</span></h1>
        <p style={{ color: 'var(--ink-2)', margin: '20px 0 30px' }}>That page doesn&apos;t exist — maybe it moved.</p>
        <Link to="/" className="btn btn-accent">Back home</Link>
      </div>
    </section>
  )
}
