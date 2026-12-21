import { LegalPage } from '../../components/sections/LegalPage'
import { usePageTitle } from '../../hooks/usePageTitle'

export default function PrivacyPolicyPage() {
  usePageTitle('meta.privacy')
  return (
    <LegalPage
      title="privacy.title"
      showUpdateDate
      sections={[
        { title: 'privacy.s1.title', body: 'privacy.s1.body' },
        { title: 'privacy.s2.title', body: 'privacy.s2.body' },
        { title: 'privacy.s3.title', body: 'privacy.s3.body' },
        { title: 'privacy.s4.title', body: 'privacy.s4.body' },
        { title: 'privacy.s5.title', body: 'privacy.s5.body' },
        { title: 'privacy.s6.title', body: 'privacy.s6.body', withEmail: true },
        { title: 'privacy.s7.title', body: 'privacy.s7.body' },
        { title: 'privacy.s8.title', body: 'privacy.s8.body' },
        { title: 'privacy.s9.title', body: 'privacy.s9.body', withEmail: true },
      ]}
    />
  )
}
