import Link from 'next/link'
import { EN_GUIDES, enGuidePath } from '@/lib/site/guides-en'

/**
 * 404 inside the English site (/en/...), e.g. a mistyped guide link.
 * Without this, English visitors fell through to the app's Chinese 404, which links to
 * the logged-in home. Next.js adds noindex to 404 responses on its own.
 */
export default function EnglishNotFound() {
  return (
    <section className="page-hero">
      <div className="wrap">
        <p className="crumbs">Pawside / 404</p>
        <h1 className="display" style={{ marginTop: 16 }}>This page isn&apos;t here.</h1>
        <p className="lede" style={{ maxWidth: 640 }}>
          The link may be mistyped, or the page has moved. These might be what you were looking for:
        </p>
        <ul className="list" style={{ marginTop: 16 }}>
          {EN_GUIDES.map((guide) => (
            <li key={guide.slug}><Link href={enGuidePath(guide)}>{guide.title}</Link></li>
          ))}
        </ul>
        <p style={{ marginTop: 24 }}>
          <Link href="/en" className="btn btn--ink">Back to the English home page</Link>
        </p>
      </div>
    </section>
  )
}
