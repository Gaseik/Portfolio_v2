'use client'

import { useYoe } from '@/lib/hooks'
import { EMAIL, GITHUB, LINKEDIN } from '@/data/links'
import { wushi } from '@/data/projects'

export default function Hero() {
  const yoe = useYoe()

  return (
    <section className="stage hero" aria-labelledby="hero-title">
      <div className="col">
        <h1 id="hero-title" className="h-display rv">James Cheng</h1>

        <p className="lead rv" style={{ '--d': '.08s' } as React.CSSProperties}>
          Frontend engineer in London. {yoe}+ years building web and mobile products with React, Next.js and React Native, from AR to AI SaaS.
        </p>

        <dl className="facts rv" style={{ '--d': '.16s' } as React.CSSProperties}>
          <dt>Now</dt>
          <dd><a href="https://www.m10c.com/" target="_blank" rel="noopener">Frontend Engineer at M10c</a></dd>
          <dt>Building</dt>
          <dd><a href={wushi.url} target="_blank" rel="noopener">{wushi.short}, a clinic booking SaaS</a></dd>
          <dt>Studied</dt>
          <dd>MSc Computer Science, QMUL · BSc Psychology</dd>
          <dt>Open to</dt>
          <dd>Full-time roles in London or remote</dd>
        </dl>

        <div className="actions rv" style={{ '--d': '.24s' } as React.CSSProperties}>
          <a href={`mailto:${EMAIL}`} className="btn p">Email me</a>
          <a href={GITHUB} target="_blank" rel="noopener" className="text-link">GitHub</a>
          <a href={LINKEDIN} target="_blank" rel="noopener" className="text-link">LinkedIn</a>
        </div>
      </div>
    </section>
  )
}
