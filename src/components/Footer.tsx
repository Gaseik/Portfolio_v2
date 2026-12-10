'use client'

import { useEffect, useState } from 'react'

export default function Footer() {
  const [time, setTime] = useState('')

  useEffect(() => {
    const fmt = () => new Intl.DateTimeFormat('en-GB', {
      hour: '2-digit', minute: '2-digit', timeZone: 'Europe/London',
    }).format(new Date())
    setTime(fmt())
    const id = setInterval(() => setTime(fmt()), 15000)
    return () => clearInterval(id)
  }, [])

  return (
    <footer className="ftr">
      <p className="ftr-name" aria-hidden>James Cheng</p>
      <div className="ftr-row">
        <span>© 2026 Wei Chieh Cheng (程韋傑)</span>
        <span>London, {time || '--:--'}</span>
        <a href="#top">Back to top</a>
      </div>
    </footer>
  )
}
