import { zodResolver } from '@hookform/resolvers/zod'
import { Mail, MapPin, Send } from 'lucide-react'
import { lazy, Suspense, useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import classroom from '../../assets/campus-classroom.webp'
import { PageHero } from '../../components/sections/PageHero'
import { SectionHeading } from '../../components/ui/SectionHeading'
import { LoadingState } from '../../components/ui/StateMessages'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { TextAreaField } from '../../components/ui/TextAreaField'
import { TextField } from '../../components/ui/TextField'
import { site } from '../../config/site'
import { usePageTitle } from '../../hooks/usePageTitle'
import type { TranslationKey } from '../../i18n/en'
import { useI18n } from '../../i18n/useI18n'
import { EMAIL_PATTERN } from '../../lib/validation'

// Leaflet is only downloaded when the contact page is opened.
const CampusMap = lazy(() => import('../../components/sections/CampusMap'))

const schema = z.object({
  name: z.string().trim().min(1, 'validation.required').max(100, 'validation.tooLong'),
  email: z.string().trim().min(1, 'validation.required').regex(EMAIL_PATTERN, 'validation.email'),
  subject: z.string().trim().min(1, 'validation.required').max(150, 'validation.tooLong'),
  message: z.string().trim().min(1, 'validation.required').max(2000, 'validation.tooLong'),
})

type ContactFormValues = z.infer<typeof schema>

export default function ContactPage() {
  usePageTitle('meta.contact')
  const { t } = useI18n()
  const [sent, setSent] = useState(false)
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormValues>({ resolver: zodResolver(schema) })

  const message = (key?: string) => (key ? t(key as TranslationKey) : undefined)

  // No backend endpoint yet: the message is handed over to the visitor's email application.
  const onSubmit = handleSubmit((values) => {
    const body = `${values.message}\n\n${values.name} <${values.email}>`
    window.location.assign(`mailto:${site.contactEmail}?subject=${encodeURIComponent(values.subject)}&body=${encodeURIComponent(body)}`)
    setSent(true)
    reset()
  })

  return (
    <>
      <PageHero title={t('contact.title')} text={t('contact.text')} />

      <section className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1fr_1.2fr] lg:px-8">
        <div>
          <ul className="space-y-6">
            <li className="flex items-start gap-4">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-primary-50 text-primary-700">
                <MapPin className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-base font-semibold">{t('contact.address')}</h2>
                <p className="mt-1 text-sm text-slate-600">{site.address}</p>
              </div>
            </li>
            <li className="flex items-start gap-4">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-primary-50 text-primary-700">
                <Mail className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-base font-semibold">{t('contact.email')}</h2>
                <a href={`mailto:${site.contactEmail}`} className="mt-1 block text-sm font-medium text-primary-700 hover:underline">
                  {site.contactEmail}
                </a>
              </div>
            </li>
          </ul>
          <img
            src={classroom}
            alt={t('life.classroom.alt')}
            width={1400}
            height={583}
            loading="lazy"
            decoding="async"
            className="mt-10 aspect-[4/3] w-full rounded-3xl object-cover object-center shadow-card"
          />
        </div>

        <form onSubmit={onSubmit} noValidate className="space-y-5 rounded-2xl border-t-4 border-primary-600 bg-white p-6 shadow-card sm:p-8">
          {sent && <Alert tone="success">{t('contact.form.success')}</Alert>}
          <TextField
            label={t('contact.form.name')}
            placeholder={t('contact.form.namePlaceholder')}
            autoComplete="name"
            error={message(errors.name?.message)}
            {...register('name')}
          />
          <TextField
            label={t('contact.form.email')}
            type="email"
            placeholder={t('contact.form.emailPlaceholder')}
            autoComplete="email"
            error={message(errors.email?.message)}
            {...register('email')}
          />
          <TextField
            label={t('contact.form.subject')}
            placeholder={t('contact.form.subjectPlaceholder')}
            error={message(errors.subject?.message)}
            {...register('subject')}
          />
          <TextAreaField
            label={t('contact.form.message')}
            placeholder={t('contact.form.messagePlaceholder')}
            error={message(errors.message?.message)}
            {...register('message')}
          />
          <Button type="submit" size="lg" className="w-full">
            <Send className="h-4 w-4" aria-hidden="true" />
            {t('contact.form.submit')}
          </Button>
        </form>
      </section>

      <section aria-labelledby="map-title" className="bg-navy-50 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading id="map-title" title={t('map.title')} subtitle={t('map.subtitle')} />
          <div className="mt-12">
            <Suspense fallback={<LoadingState />}>
              <CampusMap />
            </Suspense>
          </div>
        </div>
      </section>
    </>
  )
}
