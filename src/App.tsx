import { MotionConfig } from 'framer-motion';
import { StoreProvider } from './lib/store';
import Header from './components/Header';
import Hero from './components/Hero';
import { CategoryBlocks, EditorialBand, Stories, SwimwearCarousel } from './components/Sections';
import { Benefits, InstagramFeed, ProductGrid } from './components/Shop';
import Footer from './components/Footer';
import { CartDrawer, ProductDrawer, SearchOverlay } from './components/Panels';
import Loader from './components/motion/Loader';
import StoryViewer from './components/motion/StoryViewer';
import { FlyLayer, SmoothScroll, Toast } from './components/motion/Fx';
import { BackToTop, MarqueeStrip, PageBackground, ScrollProgress } from './components/motion/Extras';

export default function App() {
  return (
    // reducedMotion="user": con prefers-reduced-motion Framer desactiva transforms y deja solo los fades
    <MotionConfig reducedMotion="user">
      <StoreProvider>
        <SmoothScroll />
        <PageBackground />
        <ScrollProgress />
        <Loader />
        <a href="#tienda" className="sr-only z-[60] bg-choco px-4 py-2 text-ivory focus:not-sr-only focus:fixed focus:left-3 focus:top-3">
          Saltar a la tienda
        </a>
        <Header />
        <main>
          <Hero />
          <Stories />
          <CategoryBlocks />
          <SwimwearCarousel />
          <EditorialBand />
          <ProductGrid />
          <Benefits />
          <InstagramFeed />
        </main>
        <MarqueeStrip />
        <Footer />
        <ProductDrawer />
        <CartDrawer />
        <SearchOverlay />
        <StoryViewer />
        <FlyLayer />
        <Toast />
        <BackToTop />
      </StoreProvider>
    </MotionConfig>
  );
}
