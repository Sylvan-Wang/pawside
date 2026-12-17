import Link from 'next/link'
import { GUIDES, guidePath } from '@/lib/site/guides'

/**
 * 官网（/welcome/...）里的 404，例如指南链接写错。
 * 没有这一页时会落到 App 的 404，按钮指向要登录的 /home。404 响应 Next.js 会自动加 noindex。
 */
export default function SiteNotFound() {
  const newestFirst = [...GUIDES].sort((a, b) => b.published.localeCompare(a.published))
  return (
    <section className="page-hero">
      <div className="wrap">
        <p className="crumbs">爪边 / 404</p>
        <h1 className="display" style={{ marginTop: 16 }}>这一页找不到了</h1>
        <p className="lede" style={{ maxWidth: 640 }}>链接可能写错了，或者这一页已经换了地方。你也许在找这些：</p>
        <ul className="list" style={{ marginTop: 16 }}>
          {newestFirst.map((guide) => (
            <li key={guide.slug}><Link href={guidePath(guide)}>{guide.title}</Link></li>
          ))}
        </ul>
        <p style={{ marginTop: 24 }}>
          <Link href="/welcome" className="btn btn--ink">回到官网首页</Link>
        </p>
      </div>
    </section>
  )
}
