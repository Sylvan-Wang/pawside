import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import JsonLd from '@/components/site/JsonLd'
import { guidePath, guideBySlug, type GuideBlock } from '@/lib/site/guides'
import { EN_GUIDES, enGuideBySlug, enGuidePath } from '@/lib/site/guides-en'
import { SITE_URL } from '@/lib/site/content'

export const dynamicParams = false

export function generateStaticParams() {
  return EN_GUIDES.map((guide) => ({ slug: guide.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const guide = enGuideBySlug(slug)
  if (!guide) return {}
  const title = `${guide.seoTitle} | Pawside`
  const url = enGuidePath(guide)
  const zh = guideBySlug(guide.zhSlug)
  return {
    title: { absolute: title },
    description: guide.description,
    alternates: {
      canonical: url,
      languages: { en: url, ...(zh ? { 'zh-CN': guidePath(zh) } : {}) },
    },
    openGraph: {
      type: 'article', locale: 'en_US', siteName: 'Pawside', title, description: guide.description, url,
      publishedTime: guide.published, modifiedTime: guide.updated,
    },
    twitter: { card: 'summary', title, description: guide.description },
  }
}

function Block({ block }: { block: GuideBlock }) {
  switch (block.type) {
    case 'h2': return <h2 className="title guide__h2">{block.text}</h2>
    case 'p': return <p>{block.text}</p>
    case 'list': return <ul className="list">{block.items.map((item) => <li key={item}>{item}</li>)}</ul>
    case 'note': return <p className="muted small guide__note">{block.text}</p>
    case 'cat':
      return (
        <figure className="guide__cat">
          {/* eslint-disable-next-line @next/next/no-img-element -- same original artwork as the Chinese guides */}
          <img src={`/coach-cat/${block.pose}.png`} alt="" width={120} height={120} loading="lazy" />
          <figcaption>{block.caption}</figcaption>
        </figure>
      )
    case 'table':
      return (
        <div className="guide__table">
          <table>
            <thead><tr>{block.head.map((cell) => <th key={cell} scope="col">{cell}</th>)}</tr></thead>
            <tbody>{block.rows.map((row) => <tr key={row.join('|')}>{row.map((cell, i) => <td key={i}>{cell}</td>)}</tr>)}</tbody>
          </table>
        </div>
      )
  }
}

export default async function EnglishGuidePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const guide = enGuideBySlug(slug)
  if (!guide) notFound()
  const url = `${SITE_URL}${enGuidePath(guide)}`
  const zh = guideBySlug(guide.zhSlug)
  const article = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: guide.title,
    description: guide.description,
    datePublished: guide.published,
    dateModified: guide.updated,
    inLanguage: 'en',
    mainEntityOfPage: url,
    author: { '@type': 'Organization', name: 'Pawside', url: SITE_URL },
    publisher: { '@type': 'Organization', name: 'Pawside', url: SITE_URL },
  }
  // There is no English guide index yet, so the trail is home → this guide.
  const crumbs = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Pawside', item: `${SITE_URL}/en` },
      { '@type': 'ListItem', position: 2, name: guide.title, item: url },
    ],
  }
  return (
    <>
      <JsonLd data={article} />
      <JsonLd data={crumbs} />
      <article>
        <section className="page-hero">
          <div className="wrap">
            <p className="crumbs">Pawside / Guides</p>
            <h1 className="display guide__title" style={{ marginTop: 16 }}>{guide.title}</h1>
            <p className="lede" style={{ maxWidth: 640 }}>{guide.lede}</p>
            <p className="muted small" style={{ marginTop: 12 }}>
              Updated <time dateTime={guide.updated}>{guide.updated}</time> · {guide.minutes} min read
              {zh && <> · <Link href={guidePath(zh)} hrefLang="zh-CN">中文版</Link></>}
            </p>
          </div>
        </section>
        <section className="sec">
          <div className="wrap guide">
            {guide.body.map((block, index) => <Block key={index} block={block} />)}
          </div>
        </section>
      </article>
    </>
  )
}
