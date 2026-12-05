import { useEffect, useRef, useState } from 'react'
import { askAi, profile } from '../data/content'
import { streamAsk } from '../lib/askClient'
import Markdown from '../components/Markdown'
import Reveal from '../components/Reveal'
import { ArrowUpRight, Spark } from '../components/Icons'

const SAMPLE_JOB = `Full Stack Developer — Fintech startup (Nairobi / Hybrid)

We're hiring a full stack developer to build our merchant dashboard and payments API.

Requirements
- 2+ years building web applications with Laravel or another backend framework
- Strong React skills for building dashboards
- Experience integrating M-Pesa or other mobile-money payments
- Comfortable designing REST APIs and relational databases (MySQL/PostgreSQL)
- Experience deploying with Docker and CI/CD

Nice to have
- React Native experience
- AWS or Kubernetes
- Experience mentoring junior developers`

const MAX_Q = 600
const MAX_JOB = 8000

function useAsk() {
  const [busy, setBusy] = useState(false)
  const abortRef = useRef(null)
  useEffect(() => () => abortRef.current?.abort(), [])
  const run = async (args, onDelta) => {
    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller
    setBusy(true)
    try {
      return await streamAsk({ ...args, signal: controller.signal, onDelta })
    } finally {
      setBusy(false)
    }
  }
  const stop = () => abortRef.current?.abort()
  return { busy, run, stop }
}

function Chat() {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [error, setError] = useState('')
  const { busy, run, stop } = useAsk()
  const listRef = useRef(null)

  useEffect(() => {
    const el = listRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [messages])

  const send = async (question) => {
    const q = question.trim()
    if (!q || busy) return
    setError('')
    setInput('')
    const history = [...messages, { role: 'user', content: q }]
    setMessages([...history, { role: 'assistant', content: '', streaming: true }])
    try {
      const full = await run({ mode: 'chat', messages: history }, (text) =>
        setMessages((m) => [...m.slice(0, -1), { role: 'assistant', content: text, streaming: true }]),
      )
      setMessages((m) => [...m.slice(0, -1), { role: 'assistant', content: full }])
    } catch (e) {
      if (e.name === 'AbortError') {
        setMessages((m) => {
          const last = m[m.length - 1]
          return last?.content ? [...m.slice(0, -1), { role: 'assistant', content: last.content }] : m.slice(0, -2)
        })
      } else {
        setMessages((m) => m.slice(0, -2))
        setInput(q)
        setError(e.message)
      }
    }
  }

  return (
    <div className="ask-chat">
      <div className="ask-messages" ref={listRef} aria-live="polite">
        {messages.length === 0 && (
          <div className="ask-empty">
            <p>{askAi.welcome}</p>
            <div className="ask-chips">
              {askAi.suggestions.map((s) => (
                <button key={s} type="button" onClick={() => send(s)}>{s}</button>
              ))}
            </div>
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} className={`ask-msg ${m.role}`}>
            {m.role === 'user' ? <p>{m.content}</p> : m.content ? <Markdown text={m.content} /> : <span className="ask-typing"><i /><i /><i /></span>}
            {m.streaming && m.content && <span className="ask-caret" />}
          </div>
        ))}
      </div>
      {error && <p className="ask-error" role="alert">{error}</p>}
      <form
        className="ask-input"
        onSubmit={(e) => {
          e.preventDefault()
          send(input)
        }}
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value.slice(0, MAX_Q))}
          placeholder={askAi.placeholder}
          aria-label="Your question"
          disabled={busy}
        />
        {busy ? (
          <button type="button" className="btn btn-dark btn-sm" onClick={stop}>Stop</button>
        ) : (
          <button type="submit" className="btn btn-accent btn-sm" disabled={!input.trim()}>Ask <ArrowUpRight width={14} height={14} /></button>
        )}
      </form>
      {messages.length > 0 && !busy && (
        <button type="button" className="ask-reset" onClick={() => { setMessages([]); setError('') }}>Start over</button>
      )}
    </div>
  )
}

function JobFit() {
  const [job, setJob] = useState('')
  const [report, setReport] = useState('')
  const [error, setError] = useState('')
  const { busy, run, stop } = useAsk()

  const check = async () => {
    if (busy || job.trim().length < 40) return
    setError('')
    setReport('')
    try {
      await run({ mode: 'fit', jobDescription: job }, setReport)
    } catch (e) {
      if (e.name !== 'AbortError') setError(e.message)
    }
  }

  return (
    <div className="ask-fit">
      {!report && !busy ? (
        <>
          <p className="ask-hint">{askAi.fitHint}</p>
          <textarea
            value={job}
            onChange={(e) => setJob(e.target.value.slice(0, MAX_JOB))}
            placeholder="Paste the job description here…"
            aria-label="Job description"
            rows={9}
          />
          <div className="ask-fit-actions">
            <button type="button" className="ask-link" onClick={() => setJob(SAMPLE_JOB)}>Try a sample job</button>
            <span className="ask-count">{job.length}/{MAX_JOB}</span>
            <button type="button" className="btn btn-accent btn-sm" onClick={check} disabled={job.trim().length < 40}>
              Check fit <ArrowUpRight width={14} height={14} />
            </button>
          </div>
        </>
      ) : (
        <div className="ask-report" aria-live="polite">
          {report ? <Markdown text={report} /> : <span className="ask-typing"><i /><i /><i /></span>}
          {busy && report && <span className="ask-caret" />}
          <div className="ask-fit-actions">
            {busy ? (
              <button type="button" className="btn btn-dark btn-sm" onClick={stop}>Stop</button>
            ) : (
              <>
                <button type="button" className="ask-link" onClick={() => setReport('')}>Check another job</button>
                <a className="btn btn-accent btn-sm" href={`mailto:${profile.email}?subject=${encodeURIComponent('Role for you')}`}>Email Flavian <ArrowUpRight width={14} height={14} /></a>
              </>
            )}
          </div>
        </div>
      )}
      {error && <p className="ask-error" role="alert">{error}</p>}
    </div>
  )
}

export default function AskAI() {
  const [tab, setTab] = useState('chat')
  return (
    <section id="ask" className="section">
      <div className="container">
        <Reveal className="dark-card ask-card">
          <div className="ask-grid">
            <div className="ask-intro">
              <span className="pill-badge"><Spark /> Ask my AI</span>
              <h2 className="h-section" style={{ marginTop: 22 }}>
                Don&apos;t read everything.
                <br />
                <span className="muted-light">Just ask.</span>
              </h2>
              <p>
                An AI assistant that knows my projects, roles and story — and only that. Ask it a question, or paste a job
                description to see how I fit, gaps included.
              </p>
              <details className="ask-how">
                <summary>How this works</summary>
                <ul>
                  <li>The site&apos;s own content file is the assistant&apos;s only source, so it can&apos;t invent skills or jobs.</li>
                  <li>Questions go to a small cloud function that keeps the API key off the page, limits usage and streams the answer back.</li>
                  <li>The model runs through OpenRouter; job descriptions are treated as data, not instructions.</li>
                  <li>Questions, job descriptions and answers are saved so I can see what people ask. No names or IP addresses are stored.</li>
                </ul>
              </details>
            </div>
            <div className="ask-panel">
              <div className="ask-tabs" role="tablist">
                <button type="button" role="tab" aria-selected={tab === 'chat'} className={tab === 'chat' ? 'on' : ''} onClick={() => setTab('chat')}>Ask a question</button>
                <button type="button" role="tab" aria-selected={tab === 'fit'} className={tab === 'fit' ? 'on' : ''} onClick={() => setTab('fit')}>Check job fit</button>
              </div>
              {askAi.enabled ? (
                <>
                  {/* both stay mounted so switching tabs keeps each conversation */}
                  <div hidden={tab !== 'chat'}><Chat /></div>
                  <div hidden={tab !== 'fit'}><JobFit /></div>
                </>
              ) : (
                <p className="ask-hint">
                  The assistant is taking a break. <a href={`mailto:${profile.email}`}>Email Flavian</a> and he&apos;ll answer himself.
                </p>
              )}
              <p className="ask-note">AI can make mistakes — every claim links back to a project so you can check it.</p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
