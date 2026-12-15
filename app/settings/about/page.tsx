import packageJson from '@/package.json'
import AboutContent from './about-content'

const APP_VERSION = packageJson.version

/**
 * Patch B · B2: the fixed captions this replaces (per-clip attribution,
 * "方法明确 / 运行时默认" badges, the settings-page AI line, "3 个关键帧")
 * were meaningless to a user in place; this page is where that provenance
 * actually belongs, stated once. 文案在 about-content.tsx，按界面语言取。
 */
export default function AboutPage() {
  return <AboutContent version={APP_VERSION} />
}
