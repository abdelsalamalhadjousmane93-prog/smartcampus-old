import { CampusLifeSection } from '../../components/sections/CampusLifeSection'
import { CtaSection } from '../../components/sections/CtaSection'
import { FactsSection } from '../../components/sections/FactsSection'
import { FeaturesSection } from '../../components/sections/FeaturesSection'
import { HeroSection } from '../../components/sections/HeroSection'
import { HowItWorksSection } from '../../components/sections/HowItWorksSection'
import { SpacesSection } from '../../components/sections/SpacesSection'
import { usePageTitle } from '../../hooks/usePageTitle'

export default function HomePage() {
  usePageTitle('meta.home')
  return (
    <>
      <HeroSection />
      <FeaturesSection />
      <CampusLifeSection />
      <SpacesSection />
      <HowItWorksSection />
      <FactsSection />
      <CtaSection />
    </>
  )
}
