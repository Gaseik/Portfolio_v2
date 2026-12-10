'use client'

import { useEffect, useRef } from 'react'
import { prefersReducedMotion } from '@/lib/hooks'

const RINGS = [.55, .8, 1.05]
const N = 1100

/**
 * Planetary orbits drawn behind the tarot cards: three tilted rings, each carrying one planet.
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
      // the outer ring spans most of the panel's width, a little past it on narrow panels
      const scale = Math.min(w * .46, h * .62)
      const tilt = .36 // radians up from edge-on: each ring reads as a flat ellipse about 1:3
      const ct = Math.cos(tilt), st = Math.sin(tilt)
      const far = new Path2D(), near = new Path2D(), planets = new Path2D()

      for (let i = 0; i < N; i++) {
        const s = seeds[i]
        const k = i % 3
        const r = RINGS[k]
        const speed = .45 / (k + 1) // inner rings run faster
        let x: number, y: number, z: number
        if (s > .94) {
          // planet: a small dense cluster riding its ring
          const a = k * 2.1 + t * speed
          const u = s * 6283, d = .05 * ((s * 97) % 1)
          x = Math.cos(a) * r + Math.cos(u) * d
          y = Math.sin(u * 1.7) * d
          z = Math.sin(a) * r + Math.sin(u) * d
        } else {
          const a = (i / N) * Math.PI * 2 * 7 + k + t * speed * .2
          x = Math.cos(a) * r
          y = (s - .5) * .015
          z = Math.sin(a) * r
        }
        // tilt about the X axis, then project
        const y1 = y * ct - z * st
        const z1 = y * st + z * ct
        const persp = 3 / (3 - z1)
        const px = cx + x * scale * persp
        const py = cy + y1 * scale * persp
        const size = .8 + (z1 + 1) * .6
        if (s > .94) planets.rect(px, py, size + .5, size + .5)
        else (z1 > 0 ? near : far).rect(px, py, size, size)
      }

      ctx.clearRect(0, 0, w, h)
      ctx.fillStyle = 'rgba(214,200,255,.28)'
      ctx.fill(far)
      ctx.fillStyle = 'rgba(214,200,255,.6)'
      ctx.fill(near)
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
