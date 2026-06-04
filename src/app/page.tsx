'use client';
import { LanguageProvider } from '../lib/i18n';
import { CurrencyProvider } from '../lib/currency';
import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import WeatherWidget from '../components/WeatherWidget';
import Destinations from '../components/Destinations';
import TourPackages from '../components/TourPackages';
import Gallery from '../components/Gallery';
import Testimonials from '../components/Testimonials';
import About from '../components/About';
import Contact from '../components/Contact';
import Footer from '../components/Footer';
export default function HomePage() {
  return (
    <LanguageProvider>
      <CurrencyProvider>
        <Navbar />
        <Hero />
        <WeatherWidget />
        <Destinations />
        <TourPackages />
        <Gallery />
        <Testimonials />
        <About />
        <Contact />
        <Footer />
      </CurrencyProvider>
    </LanguageProvider>
  );
}
