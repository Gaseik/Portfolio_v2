'use client'

import { useEffect, useRef } from 'react'
import { prefersReducedMotion } from '@/lib/hooks'

type Vec = [number, number, number]
/** A formation: position of particle i (of n) in unit space, `t` is elapsed time for living shapes. */
type Shape = (i: number, n: number, seed: number, t: number) => Vec

const GOLDEN = Math.PI * (3 - Math.sqrt(5))

const sphere: Shape = (i, n) => {
  const y = 1 - (i / (n - 1)) * 2
  const r = Math.sqrt(1 - y * y)
  const a = i * GOLDEN
  return [Math.cos(a) * r, y, Math.sin(a) * r]
}

const ring: Shape = (i, n, seed) => {
  // three thin concentric orbits
  const k = i % 3
  const r = .62 + k * .34 + (seed - .5) * .025
  const b = (i / n) * Math.PI * 2 * 3 + k
  return [Math.cos(b) * r, (seed - .5) * .03, Math.sin(b) * r]
}

const wave: Shape = (i, n, _s, t) => {
  const cols = Math.round(Math.sqrt(n * 2))
  const x = ((i % cols) / (cols - 1) - .5) * 2.8
  const z = (Math.floor(i / cols) / Math.ceil(n / cols) - .5) * 1.6
  return [x, Math.sin(x * 2.2 + t * 1.4) * .16 + Math.cos(z * 3 + t) * .1, z]
}

const cube: Shape = (i, n) => {
  // particles on the 12 edges of a cube
  const per = Math.ceil(n / 12)
  const e = Math.floor(i / per)
  const u = (i % per) / per * 2 - 1
  const axis = e % 3
  const corner = Math.floor(e / 3)
  const s1 = corner & 1 ? 1 : -1
  const s2 = corner & 2 ? 1 : -1
  const p: Vec = [0, 0, 0]
  p[axis] = u * .75
  p[(axis + 1) % 3] = s1 * .75
  p[(axis + 2) % 3] = s2 * .75
  return p
}

/** A flat starfield in screen space ([-1,1] on both axes): the calm background behind the tarot cards. */
const sky: Shape = (i, _n, seed, t) => {
  const f = (v: number) => v - Math.floor(v)
  return [
    (f(seed * 9301.7) - .5) * 2 + Math.sin(t * .05 + seed * 40) * .01,
    (f(seed * 4931.3 + i * .6180339) - .5) * 2,
    (f(seed * 7717.1) - .5) * .8,
  ]
}

/** A double helix lying along X, twisting in place: echoes the sideways carousel of team projects. */
const helix: Shape = (i, n, seed, t) => {
  const f = (v: number) => v - Math.floor(v)
  const R = .32
  if (seed > .86) {
    // rungs between the strands, evenly spaced
    const x = (Math.round(f(seed * 131.7) * 28) / 28 - .5) * 3.4
    const ph = x * 2.4 + t * .6
    const v = f(seed * 713.3) * 2 - 1
    return [x, Math.cos(ph) * R * v, Math.sin(ph) * R * v]
  }
  const x = (i / n - .5) * 3.4
  const ph = x * 2.4 + t * .6 + (i % 2) * Math.PI
  return [x, Math.cos(ph) * R, Math.sin(ph) * R]
}

const scatter: Shape = (i, n, seed) => {
  const [x, y, z] = sphere(i, n, seed, 0)
  const r = 1.4 + seed * 1.8
  return [x * r * 1.6, y * r * .7, z * r]
}

/**
 * One formation per section, in page order. On wide screens each form is centred (`x`) on the side
 * of the section that holds the least text, and drawn large enough to run off the screen edges.
 */
/**
 * `fill` scenes spread over the whole screen, hold still and draw dim, so they read as background.
 * `calm` scenes keep their own motion but skip the page rotation, for forms with a set direction.
 */
const SCENES: { sel: string; shape: Shape; x: number; y?: number; size: number; fill?: boolean; calm?: boolean }[] = [
  { sel: '.hero',       shape: sphere,  x: .8,  size: .7 },
  { sel: '#experience', shape: ring,    x: .22, size: .5 },
  { sel: '#education',  shape: wave,    x: .5,  size: .55 },
  { sel: '#projects',   shape: cube,    x: .5,  size: .28 },
  { sel: '#osho',       shape: sky,     x: .5,  size: .5,  fill: true },
  // low on the screen, so it runs under the slides' screenshots instead of hiding behind them
  { sel: '.carousel',   shape: helix,   x: .5,  y: .86, size: .5,  calm: true },
  { sel: '#contact',    shape: scatter, x: .5,  size: .55 },
]

const smooth = (x: number) => x * x * (3 - 2 * x)
const BUCKETS = 6

/** Full-page monochrome particle field that morphs between formations as the page scrolls. */
export default function ParticleField() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    const reduce = prefersReducedMotion()
    const n = window.innerWidth < 640 ? 2000 : 3200
    const seeds = Float32Array.from({ length: n }, () => Math.random())
    const accent = seeds.map(s => (s > .955 ? 1 : 0))
    const cur = new Float32Array(n * 3) // eased position actually drawn

    let w = 0, h = 0, wide = true, raf = 0, t = 0, dt = 1, prev = 0
    let tops: number[] = []
    let lastY = window.scrollY, vel = 0
    let mx = -9999, my = -9999

    const measure = () => {
      tops = SCENES.map(s => {
        const el = document.querySelector(s.sel)
        return el ? el.getBoundingClientRect().top + window.scrollY : Infinity
      })
    }

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = window.innerWidth; h = window.innerHeight; wide = w >= 1080
      canvas.width = w * dpr; canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      measure()
    }

    /** Which two scenes we're between, and how far: morphs over the end of each section. */
    const progress = () => {
      const c = window.scrollY + h * .55
      let i = 0
      while (i < SCENES.length - 1 && c >= tops[i + 1]) i++
      if (i === SCENES.length - 1) return { a: i, b: i, k: 0 }
      const span = tops[i + 1] - tops[i]
      const local = Math.max(0, (c - tops[i]) / span)
      // a background scene holds until its section's last 15%: on phones the cards sit at the very end
      const win = SCENES[i].fill ? .15 : .45
      return { a: i, b: i + 1, k: smooth(Math.min(1, Math.max(0, (local - (1 - win)) / win))) }
    }

    const paths: Path2D[] = []
    let accentPath = new Path2D()
    let first = true

    const draw = () => {
      const y = window.scrollY
      vel += ((y - lastY) - vel) * (1 - Math.pow(.85, dt))
      lastY = y

      const { a, b, k } = progress()
      const A = SCENES[a], B = SCENES[b]
      // each scene's projection: forms are centred and square; `fill` scenes stretch over the screen
      const frame = (S: typeof A) => S.fill
        ? { cx: w / 2, cy: h / 2, sx: w * .52, sy: h * .52, still: 1, dim: .38 }
        : (() => {
            // on phones the form sits top right, above the text, and runs off the edge
            const sc = Math.min(w, h) * S.size * (wide ? 1 : .9)
            return { cx: w * (wide ? S.x : S.calm ? .5 : .66), cy: h * (wide ? S.y ?? .5 : S.calm ? .85 : .3), sx: sc, sy: sc, still: S.calm ? 1 : 0, dim: 1 }
          })()
      const fa = frame(A), fb = frame(B)
      const mix = (p: number, q: number) => p + (q - p) * k
      const cx = mix(fa.cx, fb.cx), cy = mix(fa.cy, fb.cy)
      const sx = mix(fa.sx, fb.sx), sy = mix(fa.sy, fb.sy)
      const motion = 1 - mix(fa.still, fb.still)
      const dim = mix(fa.dim, fb.dim)

      // rotation follows both time and scroll position, so scrolling visibly turns the form
      const ry = (t * .12 + y * .0009) * motion
      const rx = (.4 + Math.sin(t * .2) * .08 + Math.sin(y * .0007) * .25) * motion
      const cyR = Math.cos(ry), syR = Math.sin(ry), cxR = Math.cos(rx), sxR = Math.sin(rx)
      const scatterAmt = Math.min(Math.abs(vel) * .004, .35) // fast scrolling shakes the form apart
      const ease = first || reduce ? 1 : 1 - Math.pow(1 - .085, dt)

      for (let i = 0; i < BUCKETS; i++) paths[i] = new Path2D()
      accentPath = new Path2D()

      for (let i = 0; i < n; i++) {
        const s = seeds[i]
        const pa = A.shape(i, n, s, t)
        const pb = b === a ? pa : B.shape(i, n, s, t)
        let x = pa[0] + (pb[0] - pa[0]) * k
        let yy = pa[1] + (pb[1] - pa[1]) * k
        let z = pa[2] + (pb[2] - pa[2]) * k
        if (scatterAmt) {
          const j = s * 6283
          x += Math.sin(j + t * 3) * scatterAmt
          yy += Math.cos(j * 1.3 + t * 2.6) * scatterAmt
          z += Math.sin(j * .7 + t * 2.2) * scatterAmt
        }
        const o = i * 3
        cur[o] += (x - cur[o]) * ease
        cur[o + 1] += (yy - cur[o + 1]) * ease
        cur[o + 2] += (z - cur[o + 2]) * ease

        // rotate (Y then X) and project
        const X = cur[o], Y = cur[o + 1], Z = cur[o + 2]
        const x1 = X * cyR - Z * syR
        const z1 = X * syR + Z * cyR
        const y1 = Y * cxR - z1 * sxR
        const z2 = Y * sxR + z1 * cxR
        const persp = 3 / (3 - z2)
        let px = cx + x1 * sx * persp
        let py = cy + y1 * sy * persp

        const dx = px - mx, dy = py - my, d2 = dx * dx + dy * dy
        if (d2 < 14400) {
          const d = Math.sqrt(d2) || 1, f = (1 - d / 120) * 26
          px += (dx / d) * f; py += (dy / d) * f
        }
        if (px < -4 || px > w + 4 || py < -4 || py > h + 4) continue

        const depth = Math.min(1, Math.max(0, (z2 + 1.4) / 2.8)) // 0 far → 1 near
        const size = .7 + depth * 1.6
        if (accent[i]) accentPath.rect(px, py, size + .4, size + .4)
        else paths[Math.min(BUCKETS - 1, Math.floor(depth * BUCKETS))].rect(px, py, size, size)
      }
      first = false

      ctx.clearRect(0, 0, w, h)
      for (let i = 0; i < BUCKETS; i++) {
        ctx.fillStyle = `rgba(245,245,244,${(.12 + (i / (BUCKETS - 1)) * .78) * (wide ? 1 : .7) * dim})`
        ctx.fill(paths[i])
      }
      ctx.fillStyle = `rgba(61,139,255,${.85 * dim})`
      ctx.fill(accentPath)
    }

    // dt is measured in 60fps frames, so motion keeps the same speed on 120Hz screens and throttled tabs
    const loop = (now: number) => {
      dt = prev ? Math.min((now - prev) / 16.67, 6) : 1
      prev = now
      t += .016 * dt
      draw()
      raf = requestAnimationFrame(loop)
    }

    const onMove = (e: PointerEvent) => { mx = e.clientX; my = e.clientY }
    const onLeave = () => { mx = my = -9999 }
    const onScroll = () => { if (reduce) draw() }

    resize()
    // sections change height as content loads or expands; keep the scroll anchors current
    const ro = new ResizeObserver(measure)
    ro.observe(document.body)
    window.addEventListener('resize', resize)
    if (reduce) {
      draw()
      window.addEventListener('scroll', onScroll, { passive: true })
    } else {
      raf = requestAnimationFrame(loop)
      window.addEventListener('pointermove', onMove, { passive: true })
      document.addEventListener('mouseleave', onLeave)
    }

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      window.removeEventListener('resize', resize)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('mouseleave', onLeave)
    }
  }, [])

  return <canvas ref={ref} className="particles" aria-hidden />
}
