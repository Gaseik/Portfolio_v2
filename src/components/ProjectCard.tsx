import Image from 'next/image'

interface Props {
  cat: string
  title: string
  impact: string
  tags: string[]
  image: string
  url?: string
}

/** One slide of the team-work carousel: screenshot, then a short write-up. */
export default function ProjectCard({ cat, title, impact, tags, image, url }: Props) {
  return (
    <li className="slide">
      <div className="slide-shot">
        <Image src={image} alt={`${title} screens`} fill sizes="(max-width: 640px) 82vw, 420px" style={{ objectFit: 'cover', objectPosition: 'top center' }} />
      </div>
      <h3>{url ? <a href={url} target="_blank" rel="noopener">{title} ↗</a> : title}</h3>
      <p className="piece-meta">{cat}</p>
      <p className="slide-text">{impact}</p>
      <p className="stack-line">{tags.join(' · ')}</p>
    </li>
  )
}
