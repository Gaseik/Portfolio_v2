'use client'

import { useEffect, useRef, useState } from 'react'
import ProjectCard from './ProjectCard'
import { projects } from '@/data/projects'

/** Horizontal, snap-scrolling strip of team projects; swipe or use the arrows. Works as plain scroll without script. */
export default function TeamCarousel() {
  const track = useRef<HTMLUListElement>(null)
  const [edge, setEdge] = useState({ start: true, end: false })

  useEffect(() => {
    const el = track.current
    if (!el) return
    const update = () => setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 })
    update()
    el.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => { el.removeEventListener('scroll', update); window.removeEventListener('resize', update) }
  }, [])

  const step = (dir: 1 | -1) => {
    const el = track.current
    const slide = el?.querySelector('li')
    if (!el || !slide) return
    el.scrollBy({ left: dir * (slide.getBoundingClientRect().width + 24), behavior: 'smooth' })
  }

  return (
    <div className="carousel">
      <div className="carousel-head">
        <h2 className="sub-head rv">Shipped with teams</h2>
        <div className="carousel-nav rv">
          <button className="arrow" onClick={() => step(-1)} disabled={edge.start} aria-label="Previous project">←</button>
          <button className="arrow" onClick={() => step(1)} disabled={edge.end} aria-label="Next project">→</button>
        </div>
      </div>
      <ul className="track" ref={track} aria-label="Team projects">
        {projects.map(p => <ProjectCard key={p.title} {...p} />)}
      </ul>
    </div>
  )
}
