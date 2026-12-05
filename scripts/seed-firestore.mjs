#!/usr/bin/env node
// Copies the defaults in src/data/content.js into Firestore so the admin app can edit them.
//
//   npm run seed            add anything missing; never touches what's already there
//   npm run seed -- --force overwrite Firestore with content.js
//
// Signs in as the admin account. Set ADMIN_EMAIL / ADMIN_PASSWORD, or it will ask.

import { initializeApp } from 'firebase/app'
import { getAuth, signInWithEmailAndPassword } from 'firebase/auth'
import { doc, getDoc, getFirestore, serverTimestamp, writeBatch } from 'firebase/firestore'
import { createInterface } from 'node:readline'
import { defaultContent } from '../src/data/content.js'

const firebaseConfig = {
  apiKey: 'AIzaSyC8vlDZn44PEOHw9ThVKxVzggetDiYOtr8',
  authDomain: 'flavianportfolio.firebaseapp.com',
  projectId: 'flavianportfolio',
  storageBucket: 'flavianportfolio.firebasestorage.app',
  appId: '1:555890951624:web:cc5d85aa0165ee2877acfd',
}
const force = process.argv.includes('--force')

function ask(question, { hidden = false } = {}) {
  const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true })
  if (hidden) rl._writeToOutput = (s) => rl.output.write(s.startsWith(question) ? s : '')
  return new Promise((resolve) => rl.question(question, (answer) => (rl.close(), hidden && console.log(), resolve(answer))))
}

const app = initializeApp(firebaseConfig)
const db = getFirestore(app)

const email = process.env.ADMIN_EMAIL || (await ask('Admin email: '))
const password = process.env.ADMIN_PASSWORD || (await ask('Password: ', { hidden: true }))
await signInWithEmailAndPassword(getAuth(app), email, password)

const { projects, ...sections } = defaultContent
const batch = writeBatch(db)
const done = { added: [], skipped: [] }

async function put(path, data, label) {
  const ref = doc(db, ...path)
  if (!force && (await getDoc(ref)).exists()) return done.skipped.push(label)
  batch.set(ref, { ...data, updatedAt: serverTimestamp() })
  done.added.push(label)
}

for (const [key, data] of Object.entries(sections)) await put(['site', key], { data }, `site/${key}`)
for (const [i, p] of projects.entries()) await put(['projects', p.slug], { ...p, order: i, published: true }, `projects/${p.slug}`)

await batch.commit()
console.log(`Added ${done.added.length}: ${done.added.join(', ') || '—'}`)
if (done.skipped.length) console.log(`Already there, left alone (${done.skipped.length}): ${done.skipped.join(', ')}`)
process.exit(0)
