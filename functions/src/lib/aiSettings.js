// AI settings edited in the admin app's AI tab (Firestore admin/ai), with safe defaults.
import { db } from './admin.js'

export const DEFAULT_AI = {
  enabled: true,
  model: 'anthropic/claude-haiku-5.5',
  temperature: 0.3,
  maxTokensChat: 500,
  maxTokensFit: 1100,
  perHour: 20, // questions per visitor per hour (per warm server instance)
  dailyBudgetUsd: 1, // the assistant pauses for the rest of the Nairobi day once spend reaches this
  extraInstructions: '',
  logConversations: true,
  draftModel: '', // model for "Write it with AI" on projects; empty = same as model (needs image input)
}

let cache = { at: 0, value: DEFAULT_AI }

/** Cached for 30 s so a burst of questions doesn't re-read the doc every time. */
export async function aiSettings() {
  if (Date.now() - cache.at < 30_000) return cache.value
  try {
    const doc = (await db().doc('admin/ai').get()).data() || {}
    const v = { ...DEFAULT_AI, ...doc }
    v.temperature = clamp(Number(v.temperature), 0, 1.2, DEFAULT_AI.temperature)
    v.maxTokensChat = clamp(Number(v.maxTokensChat), 100, 2000, DEFAULT_AI.maxTokensChat)
    v.maxTokensFit = clamp(Number(v.maxTokensFit), 300, 3000, DEFAULT_AI.maxTokensFit)
    v.perHour = clamp(Number(v.perHour), 1, 500, DEFAULT_AI.perHour)
    v.dailyBudgetUsd = clamp(Number(v.dailyBudgetUsd), 0, 100, DEFAULT_AI.dailyBudgetUsd)
    v.model = typeof v.model === 'string' && /^[\w.-]+\/[\w.:-]+$/.test(v.model) ? v.model : DEFAULT_AI.model
    v.extraInstructions = String(v.extraInstructions || '').slice(0, 4000)
    v.draftModel = typeof v.draftModel === 'string' && /^[\w.-]+\/[\w.:-]+$/.test(v.draftModel) ? v.draftModel : ''
    cache = { at: Date.now(), value: v }
  } catch (err) {
    console.warn('[ai] settings unavailable, using defaults:', err.message)
    cache = { at: Date.now(), value: cache.value }
  }
  return cache.value
}

function clamp(n, min, max, fallback) {
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback
}
