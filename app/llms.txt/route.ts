import { buildLlmsTxt } from '@/lib/site/llms'

// Built once at build time from the site's single sources of truth (lib/site/llms.ts).
export const dynamic = 'force-static'

export function GET() {
  return new Response(buildLlmsTxt(), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  })
}
