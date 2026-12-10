import { education } from '@/data/experience'

export default function Education() {
  return (
    <section id="education" className="band" aria-labelledby="education-title">
      <div className="split">
        <div className="split-side">
          <h2 id="education-title" className="h-sec rv">Education</h2>
        </div>
        <ul className="edu">
          {education.map((edu, i) => (
            <li key={edu.school} className="rv" style={{ '--d': `${.14 + i * .07}s` } as React.CSSProperties}>
              <b>{edu.degree}</b>
              <span>{edu.school} · {edu.year}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
