import { useId } from 'react'
import { badges } from '../data/content'

function Seal({ color }) {
  return (
    <svg className="badge-seal" viewBox="-10 -10 20 20" aria-hidden="true">
      <circle r="8" fill="#22c55e" stroke="#fff" strokeWidth="2" />
      <path d="M-3.4 0.2 -1 2.6 3.6 -2.2" fill="none" stroke={color || '#fff'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/** Certificate badge: the organisation's logo in a circle with a "verified" seal, or a monogram fallback. */
export default function Badge({ id, size = 56, style }) {
  const b = badges[id]
  const uid = useId().replace(/:/g, '')
  if (!b) return null

  if (b.logo) {
    return (
      <span className="badge badge-logo" role="img" aria-label={`${b.name} certified`} title={`${b.name} certified`} style={{ width: size, height: size, '--ring': b.ring, ...style }}>
        <span className="badge-disc" style={{ background: b.bg, padding: b.fit === 'cover' ? 0 : b.pad }}>
          <img src={b.logo} alt="" style={{ objectFit: b.fit === 'cover' ? 'cover' : 'contain' }} />
        </span>
        <Seal color="#fff" />
      </span>
    )
  }

  const fontSize = b.mono.length > 2 ? 17 : b.mono.length === 2 ? 20 : 26
  return (
    <span className="badge badge-logo" role="img" aria-label={`${b.name} certified`} title={`${b.name} certified`} style={{ width: size, height: size, '--ring': b.ring, ...style }}>
      <svg className="badge-disc" viewBox="0 0 64 64" style={{ background: b.bg }}>
        <defs>
          <radialGradient id={`g${uid}`} cx="30%" cy="25%" r="80%">
            <stop offset="0" stopColor={b.ring} stopOpacity=".45" />
            <stop offset=".6" stopColor={b.bg} />
          </radialGradient>
        </defs>
        <rect width="64" height="64" fill={`url(#g${uid})`} />
        <text x="32" y="34" textAnchor="middle" dominantBaseline="middle" fill={b.fg} fontFamily="General Sans, system-ui, sans-serif" fontWeight="600" fontSize={fontSize}>
          {b.mono}
        </text>
      </svg>
      <Seal color="#fff" />
    </span>
  )
}
