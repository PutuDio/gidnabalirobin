import PageShell from "../components/PageShell";
import Hero from "../components/Hero";
import HomeSpotlight from "../components/HomeSpotlight";
import TourPackages from "../components/TourPackages";
import Testimonials from "../components/Testimonials";
import WeatherWidget from "../components/WeatherWidget";
import Contact from "../components/Contact";

export default function HomePage() {
  return (
    <PageShell home>
      <Hero />
      <WeatherWidget />
      <HomeSpotlight />
      <TourPackages
        featuredIds={["ubud-tour", "karangasem-tour", "kintamani-tour"]}
      />
      <Testimonials />
      <Contact />
    </PageShell>
  );
}
