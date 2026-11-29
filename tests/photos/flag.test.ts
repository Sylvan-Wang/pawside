import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { isPhotoAlbumEnabled } from '@/lib/photos/flag'

describe('相册开关', () => {
  it('默认关，只认 1 / true', () => {
    expect(isPhotoAlbumEnabled(undefined)).toBe(false)
    expect(isPhotoAlbumEnabled('')).toBe(false)
    expect(isPhotoAlbumEnabled('0')).toBe(false)
    expect(isPhotoAlbumEnabled('1')).toBe(true)
    expect(isPhotoAlbumEnabled('true')).toBe(true)
  })

  it('设置页入口、相册页和小爪的 📷 都挂在开关后', () => {
    const settings = readFileSync('app/settings/page.tsx', 'utf8')
    expect(settings).toMatch(/isPhotoAlbumEnabled\(\) && \(\s*<Link href="\/settings\/album"/)
    const page = readFileSync('app/settings/album/page.tsx', 'utf8')
    expect(page).toMatch(/if \(!isPhotoAlbumEnabled\(\)\) notFound\(\)/)
    const panel = readFileSync('components/coach/CoachPanel.tsx', 'utf8')
    expect(panel).toMatch(/\{albumEnabled && \(\s*<>\s*<input ref=\{fileRef\}/)
  })
})
