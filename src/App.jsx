import { useEffect } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import Nav from './components/Nav'
import Footer from './components/Footer'
import FloatCta from './components/FloatCta'
import Home from './pages/Home'
import Projects from './pages/Projects'
import ProjectDetail from './pages/ProjectDetail'
import NotFound from './pages/NotFound'
import { trackPageView } from './lib/track'

function ScrollManager() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    // after the page has rendered, so document.title is the new page's
    const t = setTimeout(() => trackPageView(pathname), 0)
    return () => clearTimeout(t)
  }, [pathname])
  useEffect(() => {
    if (hash) {
      const id = hash.slice(1)
      // wait a tick so the target page has rendered
      const t = setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }), 60)
      return () => clearTimeout(t)
    }
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname, hash])
  return null
}

export default function App() {
  return (
    <>
      <div className="guides" aria-hidden="true"><div className="container" /></div>
      <ScrollManager />
      <Nav />
      <main id="top">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/projects/:slug" element={<ProjectDetail />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
      <FloatCta />
    </>
  )
}
