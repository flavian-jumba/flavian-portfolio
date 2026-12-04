import Hero from '../sections/Hero'
import { Stats, Marquee } from '../sections/Stats'
import About from '../sections/About'
import Work from '../sections/Work'
import AskAI from '../sections/AskAI'
import Stack from '../sections/Stack'
import RecentBuild from '../sections/RecentBuild'
import GitHubSection from '../sections/GitHubSection'
import Experience from '../sections/Experience'
import { Community, Services, Credentials, Contact } from '../sections/Extras'

export default function Home() {
  return (
    <>
      <Hero />
      <Stats />
      <Marquee />
      <About />
      <Work />
      <AskAI />
      <Stack />
      <RecentBuild />
      <GitHubSection />
      <Experience />
      <Community />
      <Services />
      <Credentials />
      <Contact />
    </>
  )
}
