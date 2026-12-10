import OshoCard from './OshoCard'
import WushiCard from './WushiCard'
import TeamCarousel from './TeamCarousel'

export default function Projects() {
  return (
    <section id="projects" className="work" aria-labelledby="projects-title">
      <div className="work-head">
        <h2 id="projects-title" className="h-sec rv">Projects</h2>
        <p className="lead rv" style={{ '--d': '.08s' } as React.CSSProperties}>
          Two products I designed and built on my own, then work shipped with teams.
        </p>
      </div>

      <WushiCard />
      <OshoCard />

      <TeamCarousel />
    </section>
  )
}
