import { currentSessionId, trackAsk } from './track'

/** Calls /api/ask and streams the answer text into onDelta. Resolves with the full text. */
export async function streamAsk({ mode, messages, jobDescription, signal, onDelta }) {
  trackAsk(mode, mode === 'fit' ? jobDescription : messages?.at(-1)?.content)
  const res = await fetch('/api/ask', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ mode, messages, jobDescription, sessionId: currentSessionId() }),
    signal,
  })
  if (!res.ok || !res.body) {
    const msg = (await res.text().catch(() => '')) || 'Something went wrong. Please try again.'
    const err = new Error(res.status === 404 ? 'The AI assistant is not available on this deployment yet.' : msg)
    err.status = res.status
    throw err
  }
  const reader = res.body.getReader()
  const decoder = new TextDecoder()
  let full = ''
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    const chunk = decoder.decode(value, { stream: true })
    full += chunk
    onDelta?.(full)
  }
  return full
}
