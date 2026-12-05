// Cloud Functions for the portfolio. Firebase Hosting sends /api/* here (see firebase.json).
import * as functionsV1 from 'firebase-functions/v1'
import { setGlobalOptions } from 'firebase-functions/v2'
import { onRequest } from 'firebase-functions/v2/https'
import { defineSecret } from 'firebase-functions/params'
import * as ask from './src/handlers/ask.js'
import * as draftProjectHandler from './src/handlers/draft-project.js'
import * as testPush from './src/handlers/test-push.js'
import * as track from './src/handlers/track.js'
import { toExpress } from './src/http.js'

// Same region as the Firestore database (nam5); maxInstances caps the bill if someone floods it.
setGlobalOptions({ region: 'us-central1', maxInstances: 5, memory: '256MiB' })

// Set once with: firebase functions:secrets:set OPENROUTER_API_KEY
const OPENROUTER_API_KEY = defineSecret('OPENROUTER_API_KEY')

export const askAi = onRequest({ secrets: [OPENROUTER_API_KEY], timeoutSeconds: 120 }, toExpress(ask))
// 1st gen on purpose: Google's front end adds X-AppEngine-Country/Region/City to 1st-gen HTTP
// functions (2nd gen doesn't), which is how visits get a location without storing IPs.
export const trackVisitV1 = functionsV1
  .region('us-central1')
  .runWith({ memory: '256MB', timeoutSeconds: 30, maxInstances: 5 })
  .https.onRequest(toExpress(track))
export const testPushAlert = onRequest({ timeoutSeconds: 30 }, toExpress(testPush))

// Called directly (not through Hosting, whose rewrites time out at 60 s) by the admin app.
export const draftProject = onRequest(
  { secrets: [OPENROUTER_API_KEY], timeoutSeconds: 120, memory: '512MiB' },
  toExpress(draftProjectHandler),
)
