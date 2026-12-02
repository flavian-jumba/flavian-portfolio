import { community, credentials, services, contact, profile } from '../data/content'
import Reveal from '../components/Reveal'
import Badge from '../components/Badge'
import { ArrowUpRight, Mail, WhatsApp } from '../components/Icons'

export function Community() {
  return (
    <section id="community" className="section">
      <div className="container split">
        <div><span className="num-label"><span className="num">02</span> Community</span></div>
        <div>
          <Reveal as="h2" className="h-section">{community.heading} <span className="muted-light">{community.headingMuted}</span></Reveal>
          <p style={{ color: 'var(--ink-2)', margin: '16px 0 36px', maxWidth: 520 }}>{community.intro}</p>
          <div className="card-grid-2">
            {community.items.map((c, i) => (
              <Reveal className="info-card community-card" key={c.org} delay={i * 80}>
                {c.image && (
                  <div className="community-media">
                    <img src={c.image} alt={c.imageAlt || c.org} loading="lazy" />
                  </div>
                )}
                <span className="tagline">{c.tag}</span>
                <h3>{c.title}</h3>
                <span className="org">{c.org}</span>
                <p>{c.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

export function Services() {
  return (
    <section id="services" className="section" style={{ paddingTop: 0 }}>
      <div className="container">
        <div className="section-head">
          <div>
            <span className="pill-badge soft">Work with me</span>
            <h2 className="h-section" style={{ marginTop: 18 }}>What I can <span className="muted-light">build for you.</span></h2>
          </div>
        </div>
        <div className="card-grid-3">
          {services.map((s, i) => (
            <Reveal className="info-card service-card" key={s.title} delay={i * 80}>
              <span className="num">{String(i + 1).padStart(2, '0')}</span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

export function Credentials() {
  return (
    <section id="credentials" className="section" style={{ paddingTop: 0 }}>
      <div className="container">
        <div className="section-head">
          <div>
            <span className="pill-badge soft">Always learning</span>
            <h2 className="h-section" style={{ marginTop: 18 }}>Learned online. <span className="muted-light">Proven by shipping.</span></h2>
          </div>
        </div>
        <div className="card-grid-3">
          {credentials.map((c, i) => (
            <Reveal className="info-card cred-card" key={c.title} delay={(i % 3) * 60}>
              <div className="cred-top">
                {c.badge ? <Badge id={c.badge} size={56} /> : <span className="cred-mono">{c.issuer[0]}</span>}
                <span className="tagline">{c.date}</span>
              </div>
              <h3>{c.title}</h3>
              <span className="org">{c.issuer}</span>
              <p>{c.detail}</p>
              {c.url && <a className="link-arrow" href={c.url} target="_blank" rel="noreferrer" style={{ marginTop: 'auto' }}>Verify <ArrowUpRight /></a>}
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

export function Contact() {
  const msg = encodeURIComponent(`Hi ${profile.firstName}, I came across your portfolio and I'd like to talk.`)
  return (
    <section id="contact" className="section" style={{ paddingTop: 0, paddingBottom: 0 }}>
      <div className="container">
        <Reveal className="dark-card contact-card">
          <span className="pill-badge" style={{ position: 'relative', zIndex: 1 }}>{contact.eyebrow}</span>
          <h2 className="h-display" style={{ marginTop: 26, position: 'relative', zIndex: 1 }}>
            {contact.heading} <span className="muted-light">{contact.headingMuted}</span>
          </h2>
          <p style={{ position: 'relative', zIndex: 1 }}>{contact.text}</p>
          <div className="contact-actions">
            <a href={`mailto:${profile.email}`} className="btn btn-accent"><Mail /> Email {profile.firstName} <span className="icon-box"><ArrowUpRight /></span></a>
            <a href={`https://wa.me/${profile.whatsapp}?text=${msg}`} target="_blank" rel="noreferrer" className="btn btn-ghost-dark"><WhatsApp /> WhatsApp</a>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
