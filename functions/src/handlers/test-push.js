// POST /api/test-push — the admin app's "Send test notification" button.
// Requires the admin's Firebase ID token: Authorization: Bearer <token>.
import { ADMIN_EMAIL, auth, db, messaging } from '../lib/admin.js'

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Authorization, Content-Type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}
const reply = (status, body) => Response.json(body, { status, headers: cors })

export function OPTIONS() {
  return new Response(null, { status: 204, headers: cors })
}

export async function POST(request) {
  const token = (request.headers.get('authorization') || '').replace(/^Bearer\s+/i, '')
  try {
    const user = await auth().verifyIdToken(token)
    if (user.email?.toLowerCase() !== ADMIN_EMAIL) return reply(403, { error: 'Not allowed.' })
  } catch {
    return reply(401, { error: 'Sign in again.' })
  }

  const devices = (await db().collection('devices').get()).docs.filter((d) => d.get('token'))
  if (!devices.length) return reply(404, { error: 'No devices registered for notifications yet.' })
  const res = await messaging().sendEachForMulticast({
    tokens: devices.map((d) => d.get('token')),
    notification: { title: 'Test notification ✅', body: 'Visit alerts from your portfolio will look like this.' },
    android: { priority: 'high', notification: { channelId: 'visits', color: '#ff5b22' } },
  })
  return reply(200, { sent: res.successCount, failed: res.failureCount })
}
