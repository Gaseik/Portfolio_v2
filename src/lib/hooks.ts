'use client'

import { useEffect, useState } from 'react'
import { yearsOfExperience } from '@/data/links'

export function useYoe() {
  const [yoe, setYoe] = useState(6)
  useEffect(() => {
    setYoe(yearsOfExperience())
  }, [])
  return yoe
}

export function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}
