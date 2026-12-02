import { useEffect, useState } from 'react'
import { profile } from '../data/content'
import { Close, WhatsApp } from './Icons'

export default function FloatCta() {
  const [dismissed, setDismissed] = useState(false)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const onScroll = () => {
      const contact = document.getElementById('contact')
      const nearContact = contact && contact.getBoundingClientRect().top < window.innerHeight * 0.8
      setVisible(window.scrollY > 300 && !nearContact)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  if (dismissed) return null
  const msg = encodeURIComponent(`Hi ${profile.firstName}, I came across your portfolio and I'd like to talk.`)

  return (
    <aside className={`float-cta ${visible ? '' : 'hidden'}`} aria-label="Contact">
      <button type="button" className="close" aria-label="Dismiss" onClick={() => setDismissed(true)}><Close width={14} height={14} /></button>
      <strong>Let&apos;s build something</strong>
      <small>Tell me about your project</small>
      <div className="row">
        <span>Replies within a day</span>
        <a className="btn btn-accent btn-sm" href={`https://wa.me/${profile.whatsapp}?text=${msg}`} target="_blank" rel="noreferrer">
          <WhatsApp /> Chat
        </a>
      </div>
    </aside>
  )
}
