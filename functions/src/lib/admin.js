// Firebase Admin for the Cloud Functions. On Google's servers it signs in as the project's own
// service account automatically — no key file. FIRESTORE_EMULATOR_HOST switches to the emulator.
import { getApps, initializeApp } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'
import { getFirestore } from 'firebase-admin/firestore'
import { getMessaging } from 'firebase-admin/messaging'

export const PROJECT_ID = 'flavianportfolio'
export const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || 'flaviajumba@gmail.com').toLowerCase()
export const usingEmulator = !!process.env.FIRESTORE_EMULATOR_HOST

const app = () => getApps()[0] ?? initializeApp({ projectId: PROJECT_ID })

export const db = () => getFirestore(app())
export const messaging = () => getMessaging(app())
export const auth = () => getAuth(app())
