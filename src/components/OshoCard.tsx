'use client'

import { useState } from 'react'
import { osho } from '@/data/projects'
import FeatureCard from './FeatureCard'
import OrbitCanvas from './OrbitCanvas'

const CARDS = [
  { name: 'Clarity' },
  { name: 'Creativity' },
  { name: 'Courage' },
]

function TarotSpread() {
  const [flipped, setFlipped] = useState<number | null>(null)

  return (
    <>
      <OrbitCanvas />
      <div className="t-spread">
        {CARDS.map((c, i) => (
          <button
            key={c.name}
            className={`t-card${flipped === i ? ' flip' : ''}`}
            onClick={() => setFlipped(f => (f === i ? null : i))}
            aria-label={`Draw card: ${c.name}`}
          >
            <span className="t-inner">
              <span className="t-face t-back"><span aria-hidden /></span>
              <span className="t-face t-front"><small>{c.name}</small></span>
            </span>
          </button>
        ))}
      </div>
      <div className="t-hint">hover or tap to draw a card</div>
    </>
  )
}

export default function OshoCard() {
  return (
    <FeatureCard
      id="osho"
      project={osho}
      emphasis={['entirely solo', 'streaming AI interpretations']}
      visual={<TarotSpread />}
      visualClass="osho-vis"
    />
  )
}
