import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import { loadContent } from './lib/remoteContent'
import { initTracking } from './lib/track'

initTracking()

const root = createRoot(document.getElementById('root'))

// Content edited in the admin app lives in Firestore; it's applied before the first render.
loadContent(() =>
  root.render(
    <StrictMode>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </StrictMode>,
  ),
)
