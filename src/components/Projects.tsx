import OshoCard from './OshoCard'
import WushiCard from './WushiCard'
import TeamCarousel from './TeamCarousel'

export default function Projects() {
  return (
    <section id="projects" className="work" aria-labelledby="projects-title">
      <div className="work-head">
        <h2 id="projects-title" className="h-sec rv">Projects</h2>
      </div>

      <WushiCard />
      <OshoCard />

      <TeamCarousel />
    </section>
  )
}
