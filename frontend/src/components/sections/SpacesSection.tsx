import { Check, GraduationCap, Presentation, Settings2 } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useI18n } from '../../i18n/useI18n'
import type { TranslationKey } from '../../i18n/en'
import { SectionHeading } from '../ui/SectionHeading'

interface Space {
  id: string
  icon: LucideIcon
  title: TranslationKey
  text: TranslationKey
  bullets: TranslationKey[]
}

const spaces: Space[] = [
  {
    id: 'student',
    icon: GraduationCap,
    title: 'home.spaces.student.title',
    text: 'home.spaces.student.text',
    bullets: ['home.spaces.student.b1', 'home.spaces.student.b2', 'home.spaces.student.b3'],
  },
  {
    id: 'staff',
    icon: Presentation,
    title: 'home.spaces.staff.title',
    text: 'home.spaces.staff.text',
    bullets: ['home.spaces.staff.b1', 'home.spaces.staff.b2', 'home.spaces.staff.b3'],
  },
  {
    id: 'admin',
    icon: Settings2,
    title: 'home.spaces.admin.title',
    text: 'home.spaces.admin.text',
    bullets: ['home.spaces.admin.b1', 'home.spaces.admin.b2', 'home.spaces.admin.b3'],
  },
]

export function SpacesSection() {
  const { t } = useI18n()
  return (
    <section aria-labelledby="spaces-title" className="bg-primary-50/70 py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading id="spaces-title" title={t('home.spaces.title')} subtitle={t('home.spaces.subtitle')} />
        <div className="mt-14 grid gap-6 lg:grid-cols-3">
          {spaces.map((space) => (
            <article key={space.id} id={space.id} className="rounded-2xl bg-white p-8 shadow-soft">
              <span className="grid h-14 w-14 place-items-center rounded-2xl bg-navy-900 text-gold-400">
                <space.icon className="h-7 w-7" aria-hidden="true" />
              </span>
              <h3 className="mt-6 text-xl font-semibold">{t(space.title)}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{t(space.text)}</p>
              <ul className="mt-6 space-y-3">
                {space.bullets.map((bullet) => (
                  <li key={bullet} className="flex items-start gap-3 text-sm text-navy-800">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary-600" aria-hidden="true" />
                    {t(bullet)}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
