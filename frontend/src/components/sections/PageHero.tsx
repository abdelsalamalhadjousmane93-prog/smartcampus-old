interface PageHeroProps {
  title: string
  text?: string
}

/** Compact hero used by the secondary public pages. */
export function PageHero({ title, text }: PageHeroProps) {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-navy-50 to-white">
      <div aria-hidden="true" className="absolute -right-16 -top-10 h-56 w-56 rounded-full bg-primary-100/70 blur-3xl" />
      <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <h1 className="text-4xl font-semibold text-primary-700 sm:text-5xl">{title}</h1>
        <div className="mt-4 h-1 w-16 rounded-full bg-gold-400" aria-hidden="true" />
        {text && <p className="mt-5 max-w-2xl text-lg text-slate-600">{text}</p>}
      </div>
    </section>
  )
}
