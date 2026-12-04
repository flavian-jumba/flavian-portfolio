import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { profile, projects } from '../data/content'
import { ArrowUpRight, ChevronDown, Menu, Close } from './Icons'

const links = [
  { label: 'About', to: '/#about' },
  { label: 'Work', to: '/#work' },
  { label: 'Stack', to: '/#stack' },
  { label: 'Experience', to: '/#experience' },
  { label: 'Ask AI ✦', to: '/#ask' },
]

export default function Nav() {
  const [ddOpen, setDdOpen] = useState(false)
  const [mobile, setMobile] = useState(false)
  const ddRef = useRef(null)
  const location = useLocation()

  useEffect(() => {
    setDdOpen(false)
    setMobile(false)
  }, [location])

  useEffect(() => {
    const onDoc = (e) => ddRef.current && !ddRef.current.contains(e.target) && setDdOpen(false)
    document.addEventListener('click', onDoc)
    return () => document.removeEventListener('click', onDoc)
  }, [])

  const featured = projects.filter((p) => p.featured).slice(0, 3)

  return (
    <header className="nav-wrap">
      <div className="container">
        <nav className="nav" aria-label="Main">
          <Link to="/" className="brand">{profile.firstName}<span>.</span></Link>
          <div className="nav-links">
            {links.map((l) => <Link key={l.to} to={l.to}>{l.label}</Link>)}
            <div className={`nav-dd ${ddOpen ? 'open' : ''}`} ref={ddRef}>
              <button type="button" aria-expanded={ddOpen} onClick={() => setDdOpen((v) => !v)}>
                Projects <ChevronDown />
              </button>
              <div className="nav-dd-menu">
                {featured.map((p) => (
                  <Link key={p.slug} to={`/projects/${p.slug}`}>
                    <strong>{p.title}</strong>
                    <small>{p.category} · {p.date}</small>
                  </Link>
                ))}
                <Link to="/projects"><strong>All projects →</strong></Link>
              </div>
            </div>
            {profile.github && <a href={`https://github.com/${profile.github}`} target="_blank" rel="noreferrer">GitHub</a>}
          </div>
          <Link to="/#contact" className="btn btn-light btn-sm">Let&apos;s talk <ArrowUpRight width={14} height={14} /></Link>
          <button type="button" className="nav-burger" aria-label={mobile ? 'Close menu' : 'Open menu'} aria-expanded={mobile} onClick={() => setMobile((v) => !v)}>
            {mobile ? <Close /> : <Menu />}
          </button>
        </nav>
        {mobile && (
          <div className="mobile-menu">
            {links.map((l) => <Link key={l.to} to={l.to}>{l.label}</Link>)}
            <Link to="/projects">All projects</Link>
            <Link to="/#contact">Let&apos;s talk →</Link>
          </div>
        )}
      </div>
    </header>
  )
}
