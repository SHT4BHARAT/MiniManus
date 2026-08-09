import { Navbar } from '@/components/landing/Navbar'
import { HeroSection } from '@/components/landing/HeroSection'
import { AgentTrioShowcase } from '@/components/landing/AgentTrioShowcase'
import { FeatureGrid } from '@/components/landing/FeatureGrid'
import { TechStack } from '@/components/landing/TechStack'
import { Footer } from '@/components/landing/Footer'

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100 light-orange:bg-stone-50 light-orange:text-stone-900">
      <Navbar />
      <main id="main" className="flex-grow">
        <HeroSection />
        <AgentTrioShowcase />
        <FeatureGrid />
        <TechStack />
      </main>
      <Footer />
    </div>
  )
}
