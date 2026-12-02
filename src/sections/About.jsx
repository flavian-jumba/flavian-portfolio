import { about } from '../data/content'
import Reveal from '../components/Reveal'

export default function About() {
  const [first, second, ...rest] = about.paragraphs
  return (
    <section id="about" className="section">
      <div className="container split">
        <div><span className="num-label"><span className="num">01</span> About</span></div>
        <div>
          <Reveal as="h2" className="h-section">
            {about.heading}
            <br />
            <span className="muted-light">{about.headingMuted}</span>
          </Reveal>
          <div className="about-cols">
            <Reveal as="p" className="about-lead">{first}</Reveal>
            <Reveal as="p" delay={80}>{second}</Reveal>
          </div>
          <Reveal className="quote-card">
            <span className="qmark">&ldquo;</span>
            <p>{about.quote}</p>
          </Reveal>
          <div className="about-cols" style={{ marginTop: 32 }}>
            {rest.map((p, i) => <Reveal as="p" key={i} delay={i * 80}>{p}</Reveal>)}
          </div>

          {about.journey?.length > 0 && (
            <div className="journey">
              <span className="eyebrow" style={{ color: 'var(--muted)' }}>{about.journeyTitle}</span>
              <ol className="journey-list">
                {about.journey.map((step, i) => (
                  <Reveal as="li" key={step.title} delay={(i % 3) * 80} className="journey-step">
                    <span className="journey-dot">{i + 1}</span>
                    <span className="journey-when">{step.when}</span>
                    <strong>{step.title}</strong>
                    <p>{step.text}</p>
                  </Reveal>
                ))}
              </ol>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
