import PageShell from "../../components/PageShell";
import TourPackages from "../../components/TourPackages";

export default function ToursPage() {
  return (
    <PageShell>
      <section
        className="py-16 md:py-24 bg-cover bg-center"
        style={{
          backgroundImage:
            "linear-gradient(rgba(1, 7, 54, 0.58), rgba(1, 7, 54, 0.58)), url('/img/TP_Banner.webp')",
        }}
      >
        <div className="max-w-7xl mx-auto px-6">
          <p className="text-xs uppercase tracking-[0.18em] text-white/80 mb-4">
            Tour Packages
          </p>
          <h1 className="text-5xl md:text-7xl font-bold text-white tracking-tight">
            Explore Bali your way
          </h1>
        </div>
      </section>
      <TourPackages />
    </PageShell>
  );
}
