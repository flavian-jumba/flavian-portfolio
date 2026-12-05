// The AI's fallback knowledge is the site's own content.js; Cloud Functions only upload this
// folder, so copy it in before deploying (firebase.json runs this as a predeploy step).
import { copyFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const from = fileURLToPath(new URL('../src/data/content.js', import.meta.url))
const to = fileURLToPath(new URL('./src/defaultContent.js', import.meta.url))
copyFileSync(from, to)
console.log('copied content.js → functions/src/defaultContent.js')
