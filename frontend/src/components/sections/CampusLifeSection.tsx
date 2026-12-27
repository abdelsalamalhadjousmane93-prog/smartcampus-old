import classroom from '../../assets/campus-classroom.webp'
import graduation from '../../assets/campus-graduation.jpg'
import itLab from '../../assets/campus-it-lab.jpg'
import library from '../../assets/campus-library.jpg'
import studentLife from '../../assets/student-life-group.jpg'
import { useI18n } from '../../i18n/useI18n'
import type { TranslationKey } from '../../i18n/en'
import { SectionHeading } from '../ui/SectionHeading'

const photos: Array<{ src: string; alt: TranslationKey; caption: TranslationKey }> = [
  { src: library, alt: 'life.library.alt', caption: 'life.library' },
  { src: itLab, alt: 'life.lab.alt', caption: 'life.lab' },
  { src: studentLife, alt: 'life.students.alt', caption: 'life.students' },
  { src: graduation, alt: 'life.graduation.alt', caption: 'life.graduation' },
]

/** Real photos of the campus: study spaces, labs, student life. */
export function CampusLifeSection() {
  const { t } = useI18n()
  return (
    <section aria-labelledby="life-title" className="bg-primary-50/70 py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading id="life-title" title={t('life.title')} subtitle={t('life.subtitle')} />

        <figure className="relative mt-14 overflow-hidden rounded-3xl shadow-card">
          <img
            src={classroom}
            alt={t('life.classroom.alt')}
            width={1400}
            height={583}
            loading="lazy"
            decoding="async"
            className="h-64 w-full object-cover sm:h-80 lg:h-[26rem]"
          />
          <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy-900/90 via-navy-900/60 to-transparent px-6 pb-6 pt-16 text-white sm:px-10">
            <p className="font-heading text-xl font-semibold sm:text-2xl">{t('life.classroom')}</p>
            <p className="mt-1 max-w-2xl text-sm text-slate-200 sm:text-base">{t('life.classroom.text')}</p>
          </figcaption>
        </figure>

        <ul className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
          {photos.map((photo) => (
            <li key={photo.src}>
              <figure className="group overflow-hidden rounded-2xl bg-white shadow-soft transition-shadow hover:shadow-card">
                <div className="overflow-hidden">
                  <img
                    src={photo.src}
                    alt={t(photo.alt)}
                    width={330}
                    height={220}
                    loading="lazy"
                    decoding="async"
                    className="aspect-[3/2] w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <figcaption className="px-4 py-3 text-sm font-medium text-navy-800">{t(photo.caption)}</figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
