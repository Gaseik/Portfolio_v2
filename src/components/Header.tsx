'use client'

import { useEffect, useState } from 'react'
import { EMAIL } from '@/data/links'

const NAV = [
  { id: 'experience', label: 'Experience' },
  { id: 'projects',   label: 'Projects' },
  { id: 'contact',    label: 'Contact' },
]

export default function Header() {
  const [scrolled, setScrolled] = useState(false)
  const [active, setActive] = useState('')

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 10)
      let current = ''
      for (const { id } of NAV) {
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top < window.innerHeight * .4) current = id
      }
      setActive(current)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header className={`hdr${scrolled ? ' scrolled' : ''}`}>
      <a href="#top" className="wordmark">James Cheng</a>
      <nav className="nav" aria-label="Sections">
        {NAV.map(({ id, label }) => (
          <a key={id} href={`#${id}`} className={active === id ? 'on' : undefined} aria-current={active === id ? 'true' : undefined}>
            {label}
          </a>
        ))}
        <a href={`mailto:${EMAIL}`} className="btn p">Email me</a>
      </nav>
    </header>
  )
}
