import { Compass } from 'lucide-react'
import { LinkButton } from '../../components/ui/LinkButton'
import { usePageTitle } from '../../hooks/usePageTitle'
import { useI18n } from '../../i18n/useI18n'

export default function NotFoundPage() {
  usePageTitle('meta.notFound')
  const { t } = useI18n()
  return (
    <section className="mx-auto flex max-w-2xl flex-col items-center px-4 py-24 text-center">
      <span className="grid h-20 w-20 place-items-center rounded-3xl bg-primary-50 text-primary-700">
        <Compass className="h-10 w-10" aria-hidden="true" />
      </span>
      <p className="mt-6 font-heading text-6xl font-bold text-gold-500">404</p>
      <h1 className="mt-2 text-3xl font-semibold">{t('notFound.title')}</h1>
      <p className="mt-3 text-slate-600">{t('notFound.text')}</p>
      <LinkButton to="/" size="lg" className="mt-8">
        {t('notFound.back')}
      </LinkButton>
    </section>
  )
}
