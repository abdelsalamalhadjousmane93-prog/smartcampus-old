import { LegalPage } from '../../components/sections/LegalPage'
import { usePageTitle } from '../../hooks/usePageTitle'

export default function TermsPage() {
  usePageTitle('meta.terms')
  return (
    <LegalPage
      title="terms.title"
      sections={[
        { title: 'terms.s1.title', body: 'terms.s1.body' },
        { title: 'terms.s2.title', body: 'terms.s2.body' },
        { title: 'terms.s3.title', body: 'terms.s3.body' },
        { title: 'terms.s4.title', body: 'terms.s4.body' },
        { title: 'terms.s5.title', body: 'terms.s5.body' },
        { title: 'terms.s6.title', body: 'terms.s6.body' },
        { title: 'terms.s7.title', body: 'terms.s7.body', withEmail: true },
      ]}
    />
  )
}
