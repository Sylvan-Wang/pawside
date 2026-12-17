import { notFound } from 'next/navigation'

// Any unknown /en/... path renders app/en/not-found.tsx (English), not the app's Chinese 404.
export default function MissingEnglishPage() {
  notFound()
}
