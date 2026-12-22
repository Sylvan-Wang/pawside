import Link from 'next/link'

export type LegalSection = { title: string; paragraphs?: string[]; bullets?: string[] }

/**
 * English legal pages (/en/privacy, /en/terms). The text is a translation of the Chinese
 * pages (app/privacy, app/terms); the Chinese version is the one that applies, and every
 * change to it must be mirrored here (tests/site/en-legal.test.ts checks the section count).
 */
export default function LegalPage({
  title,
  intro,
  updated,
  zhHref,
  sections,
}: {
  title: string
  intro: string
  updated: string
  zhHref: string
  sections: LegalSection[]
}) {
  return (
    <article>
      <section className="page-hero">
        <div className="wrap">
          <p className="crumbs">Pawside / {title}</p>
          <h1 className="display guide__title" style={{ marginTop: 16 }}>{title}</h1>
          <p className="lede" style={{ maxWidth: 640 }}>{intro}</p>
          <p className="muted small" style={{ marginTop: 12 }}>
            Last updated {updated} ·{' '}
            <Link href={zhHref} hrefLang="zh-CN">中文版</Link>
            {' '}· This is a translation. If the two versions differ, the Chinese version applies.
          </p>
        </div>
      </section>
      <section className="sec">
        <div className="wrap guide">
          {sections.map((section) => (
            <div key={section.title}>
              <h2 className="title guide__h2">{section.title}</h2>
              {section.paragraphs?.map((text) => <p key={text}>{text}</p>)}
              {section.bullets && (
                <ul className="list">
                  {section.bullets.map((item) => <li key={item}>{item}</li>)}
                </ul>
              )}
            </div>
          ))}
        </div>
      </section>
    </article>
  )
}
