'use client'

import Image from 'next/image'
import { useState } from 'react'
import { experience } from '@/data/experience'
import { STACK } from '@/data/links'
import { useYoe } from '@/lib/hooks'

export default function Experience() {
  const yoe = useYoe()
  const [open, setOpen] = useState<string | null>(experience[0].company)

  return (
    <section id="experience" className="band" aria-labelledby="experience-title">
      <div className="split">
        <div className="split-side">
          <h2 id="experience-title" className="h-sec rv">Experience</h2>
          <p className="lead rv" style={{ '--d': '.08s' } as React.CSSProperties}>
            {yoe}+ years across London and Taipei, at agencies, startups and enterprise teams.
          </p>
          <p className="tools rv" style={{ '--d': '.16s' } as React.CSSProperties}>
            <b>Tools I use most</b>
            {STACK.join(' · ')}
          </p>
        </div>

        <ol className="roles">
          {experience.map((exp, i) => {
            const isOpen = open === exp.company
            const id = `role-${i}`
            return (
              // open state lives in a data attribute: rewriting className would drop the entrance's .in class
              <li key={exp.company} className="role rv" data-open={isOpen || undefined} style={{ '--d': `${.12 + i * .07}s` } as React.CSSProperties}>
                <button className="role-btn" onClick={() => setOpen(isOpen ? null : exp.company)} aria-expanded={isOpen} aria-controls={id}>
                  <Image className="role-logo" src={exp.logo} alt="" width={44} height={44} unoptimized={exp.logo.endsWith('.svg')} />
                  <span className="role-title">{exp.role}</span>
                  <span className="role-period">{exp.period}</span>
                  <span className="role-at"><b>{exp.company}</b> · {exp.location}</span>
                </button>
                <div className="role-body" id={id}>
                  <div>
                    <p>
                      {exp.note}
                      {exp.url && <> <a className="text-link" href={exp.url} target="_blank" rel="noopener">{exp.url.replace(/^https:\/\/(www\.)?|\/$/g, '')}</a></>}
                    </p>
                    <ul>
                      {exp.details.map(item => <li key={item}>{item}</li>)}
                    </ul>
                  </div>
                </div>
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}
