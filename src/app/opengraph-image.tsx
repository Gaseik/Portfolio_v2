import { ImageResponse } from 'next/og'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { yearsOfExperience } from '@/data/links'
import { experience } from '@/data/experience'
import { wushi } from '@/data/projects'

export const alt = 'James Cheng — Frontend Engineer'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'
// rebuilt daily so the years count doesn't freeze at the deploy date
export const revalidate = 86400

const SANS = 'IBM Plex Sans'
const BG = '#050505'
const INK = '#f5f5f4'
const DIM = '#a3a3a2'

/**
 * The hero's particle sphere as a still SVG: a Fibonacci sphere, turned a little so it
 * doesn't look flat, with nearer dots brighter and larger and a few in the accent blue.
 * Seeded, so every build draws the same picture.
 */
function sphereSvg(w: number, h: number, cx: number, cy: number, r: number) {
  const N = 2600
  const golden = Math.PI * (3 - Math.sqrt(5))
  const tiltX = -0.38, spinY = 0.6
  let seed = 7
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)

  const dots: string[] = []
  for (let i = 0; i < N; i++) {
    const y0 = 1 - (i / (N - 1)) * 2
    const rad = Math.sqrt(1 - y0 * y0)
    const th = golden * i
    let x = Math.cos(th) * rad, y = y0, z = Math.sin(th) * rad
    // spin around Y, then tip toward the viewer around X
    ;[x, z] = [x * Math.cos(spinY) + z * Math.sin(spinY), -x * Math.sin(spinY) + z * Math.cos(spinY)]
    ;[y, z] = [y * Math.cos(tiltX) - z * Math.sin(tiltX), y * Math.sin(tiltX) + z * Math.cos(tiltX)]

    const persp = 1 / (1.9 - z * 0.55)
    const px = cx + x * r * persp * 1.9
    const py = cy + y * r * persp * 1.9
    if (px < -4 || px > w + 4 || py < -4 || py > h + 4) continue

    const depth = (z + 1) / 2 // 0 far, 1 near
    const s = (1.1 + depth * 1.9).toFixed(2)
    const blue = rand() < 0.04
    const a = (0.12 + depth * 0.78).toFixed(2)
    const fill = blue ? `rgba(61,139,255,${Math.max(+a, 0.5)})` : `rgba(245,245,244,${a})`
    dots.push(`<rect x="${px.toFixed(1)}" y="${py.toFixed(1)}" width="${s}" height="${s}" fill="${fill}"/>`)
  }

  // a sparse starfield across the whole frame, as behind the page
  for (let i = 0; i < 160; i++) {
    const a = (0.08 + rand() * 0.25).toFixed(2)
    dots.push(`<rect x="${(rand() * w).toFixed(1)}" y="${(rand() * h).toFixed(1)}" width="1.4" height="1.4" fill="rgba(245,245,244,${a})"/>`)
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${dots.join('')}</svg>`
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`
}

export default async function OGImage() {
  const font = (file: string) => readFileSync(join(process.cwd(), 'src/assets/fonts', file))
  const yoe = yearsOfExperience()
  const { width: W, height: H } = size

  const facts = [
    ['Now', `${experience[0].role} at ${experience[0].company}`],
    ['Building', `${wushi.short}, a clinic booking SaaS`],
    ['Studied', 'MSc Computer Science, QMUL'],
  ]

  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', position: 'relative', backgroundColor: BG, fontFamily: SANS, overflow: 'hidden' }}>
        {/* the sphere sits right and runs off the edges, as in the hero */}
        <img src={sphereSvg(W, H, 980, 315, 390)} width={W} height={H} style={{ position: 'absolute', top: 0, left: 0 }} />

        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', width: 560, height: '100%', padding: '0 0 0 76px' }}>
          <div style={{ display: 'flex', fontSize: 84, fontWeight: 600, letterSpacing: -3.6, lineHeight: 1, color: INK }}>
            James Cheng
          </div>

          <div style={{ display: 'flex', fontSize: 25, lineHeight: 1.45, color: INK, marginTop: 26, width: 470 }}>
            Frontend engineer in London. {yoe}+ years building web and mobile products with React and Next.js.
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 38 }}>
            {facts.map(([k, v]) => (
              <div key={k} style={{ display: 'flex', fontSize: 19 }}>
                <span style={{ width: 120, color: DIM }}>{k}</span>
                <span style={{ color: INK }}>{v}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: SANS, data: font('IBMPlexSans-SemiBold.woff'), style: 'normal', weight: 600 },
        { name: SANS, data: font('IBMPlexSans-Regular.woff'), style: 'normal', weight: 400 },
      ],
    }
  )
}
