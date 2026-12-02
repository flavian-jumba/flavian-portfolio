import { Link } from 'react-router-dom'
import { profile } from '../data/content'
import { LinkedIn, GitHub } from './Icons'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-row">
        <Link to="/" className="brand">{profile.firstName}<span>.</span></Link>
        <span>© {new Date().getFullYear()} {profile.name}. Built with clean code, in {profile.location.split(',')[0]}.</span>
        <div className="footer-links">
          <a href={profile.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn"><LinkedIn /></a>
          {profile.github && <a href={`https://github.com/${profile.github}`} target="_blank" rel="noreferrer" aria-label="GitHub"><GitHub /></a>}
          <a href="#top" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }) }}>Back to top ↑</a>
        </div>
      </div>
    </footer>
  )
}
