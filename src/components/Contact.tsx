'use client'

import { useEffect, useRef, useState } from 'react'
import { EMAIL, GITHUB, LINKEDIN } from '@/data/links'

export default function Contact() {
  const [toast, setToast] = useState(false)
  const toastTimer = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => () => clearTimeout(toastTimer.current), [])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL)
      setToast(true)
      clearTimeout(toastTimer.current)
      toastTimer.current = setTimeout(() => setToast(false), 2000)
    } catch {
      window.location.href = `mailto:${EMAIL}`
    }
  }

  return (
    <section id="contact" className="stage contact" aria-labelledby="contact-title">
      <div className="col">
        <h2 id="contact-title" className="h-display rv">Let&apos;s build something.</h2>
        <p className="lead rv" style={{ '--d': '.08s', marginTop: 28 } as React.CSSProperties}>
          Open to full-time roles and freelance projects in London or remote, and happy to talk through an idea.
        </p>
        <div className="rv" style={{ '--d': '.16s' } as React.CSSProperties}>
          <button className="email-big" onClick={copy} aria-label={`Copy ${EMAIL}`}>
            {EMAIL}<small>Copy</small>
          </button>
        </div>
        <div className="actions rv" style={{ '--d': '.24s' } as React.CSSProperties}>
          <a href={`mailto:${EMAIL}`} className="btn p">Email me</a>
          <a href={GITHUB} target="_blank" rel="noopener" className="text-link">GitHub</a>
          <a href={LINKEDIN} target="_blank" rel="noopener" className="text-link">LinkedIn</a>
        </div>
      </div>

      <div className={`toast${toast ? ' show' : ''}`} role="status">Email copied</div>
    </section>
  )
}
