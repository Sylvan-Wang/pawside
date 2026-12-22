import type { Metadata } from 'next'
import Link from 'next/link'
import SiteAnalytics from '@/components/SiteAnalytics'
import { PawMark } from '@/components/site/illustrations'
import { CONTACT_EMAIL, SITE_URL, UPDATED_YEAR } from '@/lib/site/content'
import { WORKOUT_GUIDE_LICENSE_URL } from '@/lib/exercise-media'
import FirstTouch from '@/components/site/FirstTouch'
import '../welcome/site.css'

/**
 * English pages of the public site (/en/...). The app itself is Chinese today, so the
 * header and footer say so instead of offering an English sign-up.
 * The root layout sets <html lang="zh-CN">; this wrapper marks the content as English.
 */
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: 'Pawside',
  openGraph: { type: 'website', siteName: 'Pawside', locale: 'en_US' },
  twitter: { card: 'summary' },
  robots: { index: true, follow: true },
}

export default function EnglishLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="site-shell" lang="en">
      <a className="skip" href="#main">Skip to content</a>
      <header className="site-header">
        <div className="wrap site-header__inner">
          <Link href="/en" className="brand" aria-label="Pawside home (English)">
            <span className="brand__mark"><PawMark size={20} /></span>
            Pawside
          </Link>
          <nav className="nav" aria-label="Main">
            <Link href="/" hrefLang="zh-CN" className="btn btn--ink btn--small">中文版</Link>
          </nav>
        </div>
      </header>
      <main id="main">{children}</main>
      <footer className="site-footer">
        <div className="wrap">
          <p className="muted small" style={{ maxWidth: 480 }}>
            Pawside is in Chinese today; an English version is in progress. Questions:{' '}
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          </p>
          <p className="disclaimer">
            Content on this site and in the Pawside app is general information, not medical advice, and does not replace a doctor, physiotherapist or qualified coach. Training plans are based on publicly available training ideas.
          </p>
          <p className="disclaimer" style={{ marginTop: 8 }}>
            Exercise demos: original artwork by Everkinetic, expanded by Bryl Lim, some of it modified.{' '}
            <a href={WORKOUT_GUIDE_LICENSE_URL} target="_blank" rel="noreferrer">CC BY-SA 4.0</a>
          </p>
          <p className="disclaimer" style={{ marginTop: 8 }}>
            © {UPDATED_YEAR} Pawside · <Link href="/en/privacy">Privacy Policy</Link> · <Link href="/en/terms">Terms of Service</Link>
          </p>
        </div>
      </footer>
      <FirstTouch />
      <SiteAnalytics />
    </div>
  )
}
