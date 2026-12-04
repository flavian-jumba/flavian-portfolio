import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { profile, hero, heroBadges, badges } from '../data/content'
import Badge from '../components/Badge'
import { ArrowDownRight, LinkedIn, Pin, Spark } from '../components/Icons'

const listNames = (ids) => ids.map((id) => badges[id].name).join(', ').replace(/, ([^,]*)$/, ' & $1')

const formatTime = (timeZone) =>
  new Date().toLocaleTimeString('en-GB', { timeZone, hour: '2-digit', minute: '2-digit', second: '2-digit' })

function useClock(timeZone) {
  const [t, setT] = useState(() => formatTime(timeZone))
  useEffect(() => {
    const id = setInterval(() => setT(formatTime(timeZone)), 1000)
    return () => clearInterval(id)
  }, [timeZone])
  return t
}

function Globe() {
  const meridians = [0.18, 0.42, 0.66, 0.88]
  return (
    <svg className="globe" viewBox="0 0 400 400" fill="none" stroke="currentColor" strokeWidth="1">
      <circle cx="200" cy="200" r="190" />
      {[-120, -60, 0, 60, 120].map((y) => {
        const rx = Math.sqrt(190 * 190 - y * y)
        return <ellipse key={y} cx="200" cy={200 + y} rx={rx} ry={rx * 0.12} />
      })}
      <g className="spin">
        {meridians.map((k) => <ellipse key={k} cx="200" cy="200" rx={190 * k} ry="190" />)}
      </g>
    </svg>
  )
}

export default function Hero() {
  const time = useClock(profile.timezone)
  const [first, ...rest] = profile.name.split(' ')
  return (
    <section className="hero">
      <div className="container">
        <div className="hero-grid">
          <div>
            <span className="pill-badge"><span className="dot live" /> {profile.availability}</span>
            <h1 className="h-display">
              {hero.headline}
              <br />
              <span className="muted-light">{hero.headlineMuted}</span>
            </h1>
            <p className="hero-intro">
              I&apos;m <strong>{profile.name}</strong>, {hero.intro}
            </p>
            <div className="chips-row">
              <Link to="/#credentials" className="badge-stack" aria-label="Certifications">
                {heroBadges.map((id, i) => <Badge key={id} id={id} size={50} style={{ zIndex: heroBadges.length - i }} />)}
              </Link>
              <span className="chips-text">
                <strong>Certified</strong> by {listNames(heroBadges.filter((id) => badges[id].kind !== 'school'))}
                {heroBadges.some((id) => badges[id].kind === 'school') && (
                  <> · <strong>Studied</strong> at {listNames(heroBadges.filter((id) => badges[id].kind === 'school'))}</>
                )}
              </span>
            </div>
            <div className="hero-ctas">
              <Link to="/#work" className="btn btn-accent">Explore my work <span className="icon-box"><ArrowDownRight /></span></Link>
              <a href={profile.linkedin} target="_blank" rel="noreferrer" className="btn btn-light"><LinkedIn /> Connect on LinkedIn</a>
              <Link to="/#ask" className="btn btn-light"><Spark /> Ask my AI</Link>
              {profile.cv && <a href={profile.cv} className="btn btn-light" download>Download CV</a>}
            </div>
          </div>

          <div className="hero-visual">
            <Globe />
            <div className="portrait">
              {profile.photo
                ? <img src={profile.photo} alt={profile.name} />
                : <span className="initials" aria-label={profile.name}>{first[0]}{rest.join(' ')[0]}<b>.</b></span>}
            </div>
            <span className="pill-badge float-tag">{profile.photoTag}</span>
            <div className="now-card">
              <span className="eyebrow">Currently</span>
              <strong>{profile.currently.title} · {profile.currently.org}</strong>
              <small>{profile.currently.place}</small>
            </div>
          </div>
        </div>

        <div className="hero-foot">
          <span><Pin /> {hero.footnote}</span>
          <span className="clock">{profile.location.split(',')[0]} · {time} EAT</span>
        </div>
      </div>
    </section>
  )
}
