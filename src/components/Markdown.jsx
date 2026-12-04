import { Fragment } from 'react'
import { Link } from 'react-router-dom'

// Small, safe markdown renderer for AI answers: ### headings, "- " bullets,
// paragraphs, **bold**, _italic_ and [links](url). Builds React elements only —
// no raw HTML is ever injected.

function inline(text, keyBase) {
  const out = []
  const re = /\*\*([^*]+)\*\*|\[([^\]]+)\]\(([^)\s]+)\)|_([^_]+)_/g
  let last = 0
  let m
  let i = 0
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index))
    const key = `${keyBase}-${i++}`
    if (m[1]) out.push(<strong key={key}>{inline(m[1], key)}</strong>)
    else if (m[2]) {
      const href = m[3]
      if (href.startsWith('/') && !href.startsWith('//')) out.push(<Link key={key} to={href}>{m[2]}</Link>)
      else if (/^https?:\/\//.test(href)) out.push(<a key={key} href={href} target="_blank" rel="noreferrer noopener">{m[2]}</a>)
      else if (href.startsWith('mailto:')) out.push(<a key={key} href={href}>{m[2]}</a>)
      else out.push(m[2])
    } else if (m[4]) out.push(<em key={key}>{inline(m[4], key)}</em>)
    last = re.lastIndex
  }
  if (last < text.length) out.push(text.slice(last))
  return out
}

export default function Markdown({ text }) {
  const blocks = []
  let list = null
  let para = []
  const flushPara = () => {
    if (para.length) blocks.push({ type: 'p', text: para.join(' ') })
    para = []
  }
  const flushList = () => {
    if (list) blocks.push({ type: 'ul', items: list })
    list = null
  }
  for (const raw of text.split('\n')) {
    const line = raw.trim()
    if (!line) {
      flushPara()
      flushList()
    } else if (/^#{1,4}\s/.test(line)) {
      flushPara()
      flushList()
      blocks.push({ type: 'h', text: line.replace(/^#{1,4}\s/, '') })
    } else if (/^[-*•]\s/.test(line)) {
      flushPara()
      list = list || []
      list.push(line.replace(/^[-*•]\s/, ''))
    } else {
      flushList()
      para.push(line)
    }
  }
  flushPara()
  flushList()

  return (
    <div className="md">
      {blocks.map((b, i) => (
        <Fragment key={i}>
          {b.type === 'h' && <h4>{inline(b.text, `h${i}`)}</h4>}
          {b.type === 'p' && <p>{inline(b.text, `p${i}`)}</p>}
          {b.type === 'ul' && (
            <ul>{b.items.map((it, j) => <li key={j}>{inline(it, `l${i}-${j}`)}</li>)}</ul>
          )}
        </Fragment>
      ))}
    </div>
  )
}
