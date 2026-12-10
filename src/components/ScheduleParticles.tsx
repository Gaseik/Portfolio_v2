'use client'

import { useEffect, useRef } from 'react'
import { prefersReducedMotion } from '@/lib/hooks'

type Cell = { day: number; time: number }

/** Layout of the particle timetable, as fractions of the canvas: a label column and row, then the cells. */
const BOX = { x0: .06, x1: .94, y0: .1, y1: .86, labelW: .09, headH: .07 }
const GAP = 3.5 // px between dots on the grid lines

/**
 * The Wushi scheduling board drawn in particles: dotted grid lines, a dash per day and time label, and
 * a dense block for each booked session. The particles gather into the table when the panel comes into view,
 * then the booked blocks hop in a slow wave across the week so the table never sits still.
 */
export default function ScheduleParticles({ days, times, booked }: { days: number; times: number; booked: Cell[] }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    const box = canvas?.parentElement
    if (!canvas || !ctx || !box) return

    const reduce = prefersReducedMotion()
    let w = 0, h = 0, raf = 0, t = 0, prev = 0, visible = false, gather = reduce ? 1 : 0
    let mx = -9999, my = -9999
    // each particle: target x, y, kind (0 line, 1 label, 2 block, 3 block edge), seed, start x, y, block number (0 = none)
    let pts: Float32Array = new Float32Array(0)
    const STRIDE = 7

    const build = () => {
      const list: number[] = []
      const add = (x: number, y: number, kind: number, block = 0) => {
        const s = Math.random()
        list.push(x, y, kind, s, Math.random() * w, Math.random() * h, block)
      }
      const L = BOX.x0 * w, R = BOX.x1 * w, T = BOX.y0 * h, B = BOX.y1 * h
      const gx = L + BOX.labelW * w, gy = T + BOX.headH * h
      const cw = (R - gx) / days, ch = (B - gy) / times

      // grid lines: the frame's top and bottom, each row boundary, each column boundary
      for (let r = 0; r <= times; r++) {
        const y = gy + r * ch
        for (let x = L; x <= R; x += GAP) add(x, y, 0)
      }
      for (let c = 0; c <= days; c++) {
        const x = gx + c * cw
        for (let y = T; y <= B; y += GAP) add(x, y, 0)
      }
      // label dashes: one per day in the header row, one per time in the label column
      const dash = Math.max(4, Math.min(12, Math.floor((cw - 16) / 2.2 * .5)))
      for (let c = 0; c < days; c++) {
        const y = T + BOX.headH * h * .5
        for (let k = 0; k < dash; k++) for (let j = 0; j < 2; j++) add(gx + c * cw + 8 + k * 2.2, y + j * 2.2, 1)
      }
      const tdash = Math.max(4, Math.min(14, Math.floor((BOX.labelW * w - 14) / 2.2)))
      for (let r = 0; r < times; r++) {
        const y = gy + r * ch + 12
        for (let k = 0; k < tdash; k++) for (let j = 0; j < 2; j++) add(L + 6 + k * 2.2, y + j * 2.2, 1)
      }
      // booked sessions: a filled block in the top of the cell, with a brighter left edge
      booked.forEach(({ day, time }, b) => {
        const pad = Math.min(5, cw * .06)
        const x0 = gx + day * cw + pad, x1 = gx + (day + 1) * cw - pad
        const y0 = gy + time * ch + 5, y1 = y0 + Math.min(ch * .6, 34)
        for (let y = y0; y <= y1; y += 1.6) { add(x0, y, 3, b + 1); add(x0 + 1.8, y, 3, b + 1) }
        for (let x = x0 + 5; x <= x1; x += 2.6) for (let y = y0 + 1; y <= y1; y += 2.6) add(x, y, 2, b + 1)
      })
      pts = Float32Array.from(list)
    }

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const r = canvas.getBoundingClientRect()
      w = r.width; h = r.height
      canvas.width = w * dpr; canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      build()
      if (reduce || !visible) draw()
    }

    const ease = (x: number) => 1 - Math.pow(1 - x, 3)

    const draw = () => {
      const paths = [new Path2D(), new Path2D(), new Path2D(), new Path2D()]
      for (let i = 0; i < pts.length; i += STRIDE) {
        const tx = pts[i], ty = pts[i + 1], kind = pts[i + 2], s = pts[i + 3]
        // stagger: each particle starts gathering a little later than the last, by its seed
        const k = ease(Math.min(1, Math.max(0, (gather - s * .45) / .55)))
        let x = pts[i + 4] + (tx - pts[i + 4]) * k
        let y = pts[i + 5] + (ty - pts[i + 5]) * k
        // every dot trembles a little, so the settled table stays alive
        x += Math.sin(t * 2.3 + s * 40) * .9
        y += Math.cos(t * 1.9 + s * 31) * .9
        // booked blocks hop in turn: a short jump every few seconds, rolling across the week
        const b = pts[i + 6]
        if (b) {
          const p = Math.sin(t * 1.5 - b * .55)
          y -= p > 0 ? Math.pow(p, 10) * 5 * k : 0
        }
        const dx = x - mx, dy = y - my, d2 = dx * dx + dy * dy
        if (d2 < 3600) {
          const d = Math.sqrt(d2) || 1, f = (1 - d / 60) * 10
          x += (dx / d) * f; y += (dy / d) * f
        }
        const size = kind === 2 ? 1.7 : kind === 3 ? 2 : 1.5
        paths[kind].rect(x, y, size, size)
      }
      // twinkle the booked blocks as a whole, gently
      const pulse = .75 + Math.sin(t * 1.4) * .12
      ctx.clearRect(0, 0, w, h)
      ctx.fillStyle = 'rgba(245,245,244,.5)'
      ctx.fill(paths[0])
      ctx.fillStyle = 'rgba(245,245,244,.75)'
      ctx.fill(paths[1])
      ctx.fillStyle = `rgba(120,196,168,${.8 * pulse})`
      ctx.fill(paths[2])
      ctx.fillStyle = `rgba(140,220,190,${pulse})`
      ctx.fill(paths[3])
    }

    const loop = (now: number) => {
      const dt = prev ? Math.min((now - prev) / 16.67, 6) : 1
      prev = now
      t += .016 * dt
      gather = Math.min(1, gather + .012 * dt)
      draw()
      raf = requestAnimationFrame(loop)
    }

    // gather when the panel scrolls into view, and only animate while it is on screen
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      cancelAnimationFrame(raf)
      prev = 0
      if (visible && !reduce) raf = requestAnimationFrame(loop)
    }, { threshold: .2 })
    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect()
      mx = e.clientX - r.left; my = e.clientY - r.top
    }
    const onLeave = () => { mx = my = -9999 }
    const ro = new ResizeObserver(resize)
    ro.observe(box)
    io.observe(box)
    box.addEventListener('pointermove', onMove)
    box.addEventListener('pointerleave', onLeave)
    resize()

    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      ro.disconnect()
      box.removeEventListener('pointermove', onMove)
      box.removeEventListener('pointerleave', onLeave)
    }
  }, [days, times, booked])

  return <canvas ref={ref} className="wu-particles" aria-hidden />
}
