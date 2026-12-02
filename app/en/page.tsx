import type { Metadata } from 'next'
import Link from 'next/link'
import JsonLd from '@/components/site/JsonLd'
import SeedForm from '@/components/site/SeedForm'
import { SITE_URL } from '@/lib/site/content'
import { EN_GUIDES, enGuidePath } from '@/lib/site/guides-en'

/**
 * English landing page (/en). The app is Chinese today (English is behind a flag), so this
 * is a waitlist page: it says so in the first line and its only action is "tell me when
 * English is ready" (seed_signups, source "en").
 *
 * Copy: docs/auto-iteration/drafts/2026-11-18-en-landing.md (direction "sticking with it is
 * the easy part", #70). Every claim maps to a `live` feature in lib/site/features.ts, noted
 * next to each section. Not written on purpose: AI coach, chat logging (Xiaozhua answers in
 * Chinese), AI feedback (Chinese only), photo logging, devices, prices, promised results.
 */

const TITLE = 'Pawside: a workout plan that waits for you | English version in progress'
const DESCRIPTION =
  "Open the app and today's workout is ready, sized to the time you have. Miss a few days and you pick up where you left off. Pawside is in Chinese today; leave your email to hear when English is ready."

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: '/en', languages: { en: '/en', 'zh-CN': '/' } },
  openGraph: { type: 'website', locale: 'en_US', siteName: 'Pawside', title: TITLE, description: DESCRIPTION, url: '/en' },
  twitter: { card: 'summary', title: TITLE, description: DESCRIPTION },
}

// features.ts: today-plan, set-guidance, set-logging
const LESS_TO_DECIDE = [
  { title: "Today's workout is ready.", text: 'Muscle groups, exercises, and a target for every set.' },
  { title: 'Every set says what it is for.', text: 'Warm-up or working set, and how many reps to aim for, right next to it.' },
  { title: 'Log as you go.', text: "Enter your weight and reps after each set. Leave halfway and you'll continue where you stopped." },
]

export default function EnglishHome() {
  const page = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: TITLE,
    description: DESCRIPTION,
    url: `${SITE_URL}/en`,
    inLanguage: 'en',
    isPartOf: { '@type': 'WebSite', name: 'Pawside', url: SITE_URL },
  }
  return (
    <>
      <JsonLd data={page} />

      {/* hero — features.ts: today-plan, session-duration, methods */}
      <section className="hero">
        <div className="wrap hero__grid">
          <div>
            <span className="pill">English version in progress</span>
            <h1 className="display">
              Make sticking with it
              <br />
              <span className="hl">the easy part.</span>
            </h1>
            <p className="lede">
              Open the app and your next workout is ready, sized to the time you have. Skip a week and it picks up
              where you left off. Nothing to make up.
            </p>
            <div className="hero__cta">
              <a href="#waitlist" className="btn btn--ink">Tell me when English is ready</a>
            </div>
            <p className="hero__note">
              Pawside is live in Chinese today. Leave your email and we&apos;ll tell you when the English app is ready.
            </p>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element -- static sticker from /public/coach-cat */}
          <img src="/coach-cat/dumbbell-large.png" alt="Pawside's cat holding a dumbbell" width={741} height={768} className="hero__art" decoding="async" fetchPriority="high" />
        </div>
      </section>

      {/* missed days — features.ts: methods, weekly-progress */}
      <section className="sec sec--ink band on-ink" aria-labelledby="missed">
        <div className="wrap">
          <h2 className="band__big" id="missed">
            Missed a few days? <span className="hl">You don&apos;t start over.</span>
          </h2>
          <p className="band__sub">
            Your plan moves by sessions, not by calendar dates. Train on Monday, come back the following Thursday, and
            you just do the next session. No catch-up workouts, nothing marked as failed.
          </p>
        </div>
      </section>

      {/* less to decide — features.ts: today-plan, set-guidance, set-logging, session-duration */}
      <section className="sec sec--warm" aria-labelledby="decide">
        <div className="wrap">
          <h2 className="title" id="decide">Less to decide before you lift.</h2>
          <p className="lede">Pick how long you have today: 30, 45, 60 or 90 minutes. The number of exercises adjusts to fit.</p>
          <div className="cards2" style={{ marginTop: 24 }}>
            {LESS_TO_DECIDE.map((item) => (
              <article key={item.title} className="card">
                <h3 className="card__title" style={{ fontSize: 22 }}>{item.title}</h3>
                <p className="card__text">{item.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* week + meals — features.ts: weekly-progress, meal-logging, nutrition-reference */}
      <section className="sec" aria-labelledby="week">
        <div className="wrap">
          <div className="cards2">
            <article className="card card--flat">
              <h2 className="card__title" id="week" style={{ fontSize: 24 }}>Your week, your target.</h2>
              <p className="card__text">
                Set how many workouts you want this week. Home shows &ldquo;2 / 3 workouts&rdquo;. Rest days are just
                rest days.
              </p>
            </article>
            <article className="card card--flat">
              <h2 className="card__title" style={{ fontSize: 24 }}>Log meals without weighing everything.</h2>
              <p className="card__text">
                Write down what you ate. Pawside estimates calories and protein and shows a reference range for the
                day. It&apos;s a guide, not a grade.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* guides */}
      {EN_GUIDES.length > 0 && (
        <section className="sec sec--mist" aria-labelledby="guides">
          <div className="wrap">
            <h2 className="title" id="guides">Guides in English</h2>
            <ul className="list" style={{ marginTop: 16 }}>
              {EN_GUIDES.map((guide) => (
                <li key={guide.slug}><Link href={enGuidePath(guide)}>{guide.title}</Link></li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* waitlist */}
      <section className="sec sec--ink on-ink" id="waitlist" aria-labelledby="go">
        <div className="wrap seed">
          <div className="seed__copy">
            <h2 className="title" id="go">English is the next big step for Pawside.</h2>
            <p className="lede">
              The app is in Chinese today. Leave your email and you&apos;ll be among the first to try the English version.
            </p>
            <p style={{ marginTop: 24 }}>
              <Link href="/" hrefLang="zh-CN" className="btn btn--white">Read Chinese? Use it today (中文版)</Link>
            </p>
          </div>
          <div className="seed__card">
            {/* eslint-disable-next-line @next/next/no-img-element -- static sticker from /public/coach-cat */}
            <img src="/coach-cat/avatar-peek.png" alt="" aria-hidden="true" width={228} height={145} className="seed__cat" loading="lazy" decoding="async" />
            <SeedForm locale="en" />
          </div>
        </div>
      </section>
    </>
  )
}
