import AboutSection from '@/components/about/AboutSection';
import FaqSection from '@/components/faq/FaqSection';
import HeroSection from '@/components/hero/HeroSection';
import HowItWorksSection from '@/components/how-it-works/HowItWorksSection';
import ListingsSection from '@/components/listings/ListingsSection';
import MapViewSection from '@/components/map-view/MapViewSection';
import PosterModal from '@/components/PosterModal'; 

export default function Home() {
  return (
    <main>
      <PosterModal />

      <HeroSection />
      <AboutSection />
      <ListingsSection />
      <HowItWorksSection />
      <MapViewSection />
      <FaqSection />
    </main>
  );
}