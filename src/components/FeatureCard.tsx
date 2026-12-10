import { Fragment, type ReactNode } from 'react'

interface Feature {
  title: string
  url: string
  /** an extra outbound link shown beside View live */
  secondaryLink?: { label: string; url: string }
  subtitle: string
  meta: string
  description: string
  decisions: { key: string; value: string }[]
  tags: string[]
  metrics: { n: string; l: string }[]
}

/** Splits `text` around each phrase so the phrases can be set in bold without raw HTML. */
function emphasise(text: string, phrases: string[]): ReactNode[] {
  if (process.env.NODE_ENV !== 'production') {
    for (const p of phrases) if (!text.includes(p)) console.warn(`FeatureCard: emphasis phrase not found: "${p}"`)
  }
  const found = phrases.filter(p => text.includes(p))
  if (!found.length) return [text]
  const re = new RegExp(`(${found.map(p => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`)
  return text.split(re).map((part, i) => (found.includes(part) ? <strong key={i}>{part}</strong> : <Fragment key={i}>{part}</Fragment>))
}

/** One of my own products: the write-up in the text column, its working interface beside it. */
export default function FeatureCard({ id, project, emphasis, visual, visualClass }: {
  /** anchor for the particle field to switch formation on */
  id?: string
  project: Feature
  /** phrases in the description to set in bold */
  emphasis: string[]
  visual: ReactNode
  /** extra class for the visual panel, for its background */
  visualClass: string
}) {
  return (
    <article className="piece" id={id}>
      <div className="piece-text">
        <h3 className="rv">{project.title}</h3>
        <p className="piece-meta rv" style={{ '--d': '.06s' } as React.CSSProperties}>{project.subtitle}</p>
        <p className="rv" style={{ '--d': '.12s' } as React.CSSProperties}>{emphasise(project.description, emphasis)}</p>

        <dl className="figures rv" style={{ '--d': '.18s' } as React.CSSProperties}>
          {project.metrics.map(({ n, l }) => (
            <div key={l}><dt className="sr-only">{l}</dt><dd><b>{n}</b><span>{l}</span></dd></div>
          ))}
        </dl>

        <dl className="decisions rv" style={{ '--d': '.24s' } as React.CSSProperties}>
          {project.decisions.map(({ key, value }) => (
            <div key={key}><dt>{key}</dt><dd>{value}</dd></div>
          ))}
        </dl>

        <p className="stack-line rv">{project.tags.join(' · ')}</p>

        <div className="actions rv">
          <a href={project.url} target="_blank" rel="noopener" className="btn p">View live <span className="arr" aria-hidden>↗</span></a>
          {project.secondaryLink && (
            <a href={project.secondaryLink.url} target="_blank" rel="noopener" className="text-link">{project.secondaryLink.label}</a>
          )}
        </div>
      </div>

      <div className={`piece-vis rv ${visualClass}`} data-ui style={{ '--d': '.1s' } as React.CSSProperties}>{visual}</div>
    </article>
  )
}
