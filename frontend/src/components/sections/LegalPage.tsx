import { site } from '../../config/site'
import { useI18n } from '../../i18n/useI18n'
import type { TranslationKey } from '../../i18n/en'
import { PageHero } from './PageHero'

interface LegalSection {
  title: TranslationKey
  body: TranslationKey
  /** Append the contact email after the body (sentences ending with "at"). */
  withEmail?: boolean
}

interface LegalPageProps {
  title: TranslationKey
  sections: LegalSection[]
  showUpdateDate?: boolean
}

/** Layout shared by the privacy policy and the terms and conditions. */
export function LegalPage({ title, sections, showUpdateDate = false }: LegalPageProps) {
  const { t, language } = useI18n()
  const updated = new Intl.DateTimeFormat(language === 'fr' ? 'fr-FR' : 'en-GB', { dateStyle: 'long' }).format(
    new Date(site.lastPolicyUpdate),
  )

  return (
    <>
      <PageHero title={t(title)} text={showUpdateDate ? `${t('privacy.updated')} : ${updated}` : undefined} />
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="space-y-10 rounded-2xl bg-white p-6 shadow-card ring-1 ring-slate-100 sm:p-10">
          {sections.map((section) => (
            <section key={section.title} className="border-b border-slate-100 pb-8 last:border-b-0 last:pb-0">
              <h2 className="border-l-4 border-primary-600 pl-3 text-xl font-semibold">{t(section.title)}</h2>
              <p className="mt-4 leading-relaxed text-slate-600">
                {t(section.body)}
                {section.withEmail && (
                  <>
                    {' '}
                    <a href={`mailto:${site.contactEmail}`} className="font-medium text-primary-700 hover:underline">
                      {site.contactEmail}
                    </a>
                    .
                  </>
                )}
              </p>
            </section>
          ))}
        </div>
      </div>
    </>
  )
}
