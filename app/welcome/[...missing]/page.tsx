import { notFound } from 'next/navigation'

// 官网下不认识的路径走 app/welcome/not-found.tsx（留在官网），而不是 App 的 404。
export default function MissingSitePage() {
  notFound()
}
