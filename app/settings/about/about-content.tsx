'use client'
import Link from 'next/link'
import PageHeader from '@/components/PageHeader'
import { WORKOUT_GUIDE_GENERAL_SOURCE_URL, WORKOUT_GUIDE_LICENSE_URL } from '@/lib/exercise-media'
import { useT } from '@/lib/i18n/use-locale'

/** 关于页正文。版本号由服务端页面传进来，避免把整个 package.json 打进浏览器端。 */
export default function AboutContent({ version }: { version: string }) {
  const t = useT()
  return (
    <div className="min-h-screen bg-gray-50 pb-10">
      <PageHeader title={t('settingsAbout.title')} back />
      <main className="space-y-4 px-4 py-5">
        <section className="rounded-2xl bg-white p-4">
          <p className="text-lg font-semibold text-gray-900">Pawside</p>
          <p className="mt-1 text-xs text-gray-400">{t('settingsAbout.version', { version })}</p>
        </section>

        <section className="rounded-2xl bg-white p-4">
          <h2 className="text-sm font-semibold text-gray-900">{t('settingsAbout.methodTitle')}</h2>
          <p className="mt-2 text-sm leading-6 text-gray-700">{t('settingsAbout.methodBody')}</p>
        </section>

        <section className="rounded-2xl bg-white p-4">
          <h2 className="text-sm font-semibold text-gray-900">{t('settingsAbout.mediaTitle')}</h2>
          <p className="mt-2 text-sm leading-6 text-gray-700">{t('settingsAbout.mediaAttribution')}</p>
          <p className="mt-2 text-xs leading-5 text-gray-500">
            <a className="underline" href={WORKOUT_GUIDE_LICENSE_URL} target="_blank" rel="noreferrer">
              {t('settingsAbout.license')}
            </a>
            {' · '}
            <a className="underline" href={WORKOUT_GUIDE_GENERAL_SOURCE_URL} target="_blank" rel="noreferrer">
              {t('settingsAbout.source')}
            </a>
          </p>
        </section>

        <section className="rounded-2xl bg-white p-4">
          <h2 className="text-sm font-semibold text-gray-900">{t('settingsAbout.privacyTitle')}</h2>
          <p className="mt-2 text-sm leading-6 text-gray-700">{t('settingsAbout.privacyBody')}</p>
          <p className="mt-2 text-sm">
            <Link className="underline" href="/privacy">{t('settingsAbout.privacy')}</Link>
            {' · '}
            <Link className="underline" href="/terms">{t('settingsAbout.terms')}</Link>
          </p>
        </section>

        <section className="rounded-2xl bg-white p-4">
          <h2 className="text-sm font-semibold text-gray-900">{t('settingsAbout.aiTitle')}</h2>
          <p className="mt-2 text-sm leading-6 text-gray-700">{t('settingsAbout.aiBody')}</p>
        </section>
      </main>
    </div>
  )
}
