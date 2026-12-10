'use client'

import { useEffect, useRef } from 'react'
import { prefersReducedMotion } from '@/lib/hooks'

const RINGS = [.55, .8, 1.05]
const N = 2400

/**
 * Planetary orbits drawn behind the tarot cards: three face-on rings, each carrying one planet.
 * Lives inside the card panel, so it stays centred on the cards at every screen size.
 */
export default function OrbitCanvas() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    const box = canvas?.parentElement
    if (!canvas || !ctx || !box) return

    const reduce = prefersReducedMotion()
    const seeds = Float32Array.from({ length: N }, () => Math.random())
    let w = 0, h = 0, raf = 0, t = 0, prev = 0, visible = false

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const r = canvas.getBoundingClientRect()
      w = r.width; h = r.height
      canvas.width = w * dpr; canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      if (reduce || !visible) draw()
    }

    const draw = () => {
      const cx = w / 2, cy = h / 2
      // rings lie face-on, in the same plane as the cards; the outer ring just fits the canvas height
      const scale = Math.min(w * .44, h * .46)
      const dim = new Path2D(), bright = new Path2D(), planets = new Path2D()

      for (let i = 0; i < N; i++) {
        const s = seeds[i]
        const k = i % 3
        const r = RINGS[k]
        const speed = .45 / (k + 1) // inner rings run faster
        let x: number, y: number
        if (s > .97) {
          // planet: a small dense cluster riding its ring
          const a = k * 2.1 + t * speed
          const u = s * 6283, d = .05 * ((s * 97) % 1)
          x = Math.cos(a) * r + Math.cos(u) * d
          y = Math.sin(a) * r + Math.sin(u) * d
        } else {
          const a = (i / N) * Math.PI * 2 * 7 + k + t * speed * .2
          const wob = (s - .5) * .012
          x = Math.cos(a) * (r + wob)
          y = Math.sin(a) * (r + wob)
        }
        const px = cx + x * scale
        const py = cy + y * scale
        if (s > .97) planets.rect(px, py, 2, 2)
        else (s > .5 ? bright : dim).rect(px, py, 1.4, 1.4)
      }

      ctx.clearRect(0, 0, w, h)
      ctx.fillStyle = 'rgba(214,200,255,.4)'
      ctx.fill(dim)
      ctx.fillStyle = 'rgba(214,200,255,.75)'
      ctx.fill(bright)
      ctx.fillStyle = 'rgba(140,170,255,.95)'
      ctx.fill(planets)
    }

    const loop = (now: number) => {
      const dt = prev ? Math.min((now - prev) / 16.67, 6) : 1
      prev = now
      t += .016 * dt
      draw()
      raf = requestAnimationFrame(loop)
    }

    // only animate while the panel is on screen
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      cancelAnimationFrame(raf)
      prev = 0
      if (visible && !reduce) raf = requestAnimationFrame(loop)
    })
    const ro = new ResizeObserver(resize)
    ro.observe(box)
    io.observe(box)
    resize()

    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      ro.disconnect()
    }
  }, [])

  return <canvas ref={ref} className="orbit-canvas" aria-hidden />
}
