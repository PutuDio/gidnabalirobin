"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useParams } from "next/navigation";
import PageShell from "../../../components/PageShell";
import ScrollReveal from "../../../components/ScrollReveal";
import { useTranslation } from "../../../lib/i18n";
import { useCurrency } from "../../../lib/currency";

type TourMedia = { src: string; label?: { en: string; ru: string } };
export default function TourDetailPage() {
  const { t, tourItems, tourDetails, i18n, whatsappNumber } = useTranslation("common");
  const { currency, rubRate } = useCurrency();
  const { slug } = useParams<{ slug: string }>();
  const itemIndex = tourItems.findIndex((item) => item.id === slug);
  const item = itemIndex >= 0 ? tourItems[itemIndex] : tourItems[0];
  const lang = i18n.language as "en" | "ru";
  const title = t(`tourPackages.items.${itemIndex >= 0 ? itemIndex : 0}.title`);
  const media = (item as typeof item & { media?: TourMedia[] }).media ?? [];
  const detailKey = (item?.id === "balisafari-tour" ? "bali-safari" : item?.id?.replace(/-tour$/, "")) as keyof typeof tourDetails;
  const detail = tourDetails[detailKey] ?? tourDetails["ubud"];
  const prices =
    (
      item as typeof item & {
        pricingOptions?: {
          priceUSD: number;
          label: { en: string; ru: string };
          note: { en: string; ru: string };
        }[];
      }
    ).pricingOptions ?? [];
  const stops = detail?.stops ?? [];
  const [activePhoto, setActivePhoto] = useState(0);
  const [selectedPhoto, setSelectedPhoto] = useState<TourMedia | null>(null);
  const currentPhoto = media[activePhoto] ?? media[0];
  const nextPhoto = () => setActivePhoto(index => (index + 1) % media.length);
  const previousPhoto = () => setActivePhoto(index => (index - 1 + media.length) % media.length);
  const price = prices[0];
  const formatPrice = (priceUSD: number) =>
    currency === "RUB"
      ? new Intl.NumberFormat("ru-RU", {
          style: "currency",
          currency: "RUB",
          maximumFractionDigits: 0,
        }).format(Math.round(priceUSD * rubRate))
      : new Intl.NumberFormat("en-US", {
          style: "currency",
          currency: "USD",
          maximumFractionDigits: 0,
        }).format(priceUSD);
  const displayPrice = price ? formatPrice(price.priceUSD) : "";
  const waLink = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(t("tourPackages.bookingMessage", { package: title }))}`;

  return (
    <PageShell>
      <section className="bg-neutral py-12 md:py-20">
        <div className="max-w-7xl mx-auto px-6">
          <Link
            href="/tours"
            className="text-sm text-muted hover:text-foreground"
          >
            ← {t("nav.tourPackages")}
          </Link>
          <div className="mt-8 grid lg:grid-cols-[1.4fr_0.6fr] gap-8 items-start">
            <div>
              <div className="relative overflow-hidden rounded-2xl bg-black">
                <button type="button" onClick={() => setSelectedPhoto(currentPhoto)} className="block w-full cursor-zoom-in" aria-label={lang === "ru" ? "Открыть фото" : "Open photo"}>
                  <img src={currentPhoto?.src} alt={currentPhoto?.label?.[lang] ?? title} className="aspect-[16/9] w-full object-cover" />
                </button>
                {media.length > 1 && <>
                  <button type="button" onClick={previousPhoto} className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-black/50 p-2 text-white" aria-label={lang === "ru" ? "Предыдущее фото" : "Previous photo"}><ChevronLeft size={20} /></button>
                  <button type="button" onClick={nextPhoto} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-black/50 p-2 text-white" aria-label={lang === "ru" ? "Следующее фото" : "Next photo"}><ChevronRight size={20} /></button>
                  <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-1.5">{media.map((photo, index) => <button key={photo.src} type="button" onClick={() => setActivePhoto(index)} aria-label={`${lang === "ru" ? "Фото" : "Photo"} ${index + 1}`} className={`h-1.5 rounded-full transition-all ${index === activePhoto ? "w-6 bg-white" : "w-1.5 bg-white/60"}`} />)}</div>
                </>}
              </div>
            </div>
            <div className="lg:sticky lg:top-28">
              <p className="text-xs uppercase tracking-[0.18em] text-muted mb-4">
                {t("tourPackages.title")}
              </p>
              <h1 className="text-4xl md:text-6xl font-bold text-foreground tracking-tight mb-5">
                {title}
              </h1>
              <p className="text-muted leading-relaxed">
                {lang === "ru"
                  ? "Индивидуальный маршрут по Бали с местным русскоговорящим гидом."
                  : "A private Bali route with a local Russian-speaking guide."}
              </p>
              {price && (
                <div className="mt-7 rounded-2xl bg-neutral border border-border p-5">
                  <p className="text-sm text-muted">
                    {price.label[lang]} · {price.note[lang]}
                  </p>
                  <p className="text-3xl font-bold text-foreground mt-2">
                    {displayPrice}
                  </p>
                  {currency === "RUB" && (
                    <p className="mt-2 text-xs text-muted">
                      1 USD = {rubRate.toFixed(1)} ₽
                    </p>
                  )}
                  <a
                    href={waLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex rounded-full bg-primary px-6 py-3 font-semibold text-gray-900"
                  >
                    {t("tourPackages.bookNow")}
                  </a>
                </div>
              )}
            </div>
          </div>
          <ScrollReveal className="grid lg:grid-cols-[1.4fr_0.6fr] gap-12 mt-16">
            <div className="space-y-14">
              <section>
                <h2 className="text-3xl font-bold text-foreground mb-4">{lang === "ru" ? "Об этом туре" : "About this tour"}</h2>
                <p className="text-muted leading-8">{detail?.about?.[lang] ?? ""}</p>
              </section>
              <section>
                <h2 className="text-3xl font-bold text-foreground mb-6">{lang === "ru" ? "Маршрут" : "Itinerary"}</h2>
                <ol className="space-y-5">
                  {stops.map((stop, index) => (
                    <li key={stop.name} className="relative flex gap-4">
                      <span className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-gray-900">{index + 1}</span>
                      {index < stops.length - 1 && <span aria-hidden="true" className="absolute left-4 top-8 bottom-[-20px] w-px -translate-x-1/2 bg-border" />}
                      <div><h3 className="font-semibold text-foreground">{stop.name}</h3><p className="text-sm text-muted mt-1">{stop.description[lang]}</p></div>
                    </li>
                  ))}
                </ol>
              </section>
            </div>
            <aside className="rounded-2xl border border-border bg-neutral p-6 h-fit">
              <h2 className="text-xl font-bold text-foreground mb-5">{lang === "ru" ? "Включено" : "Includes"}</h2>
              <ul className="space-y-3 text-muted">{(detail?.includes?.[lang] ?? []).map(entry => <li key={entry}>✓ {entry}</li>)}</ul>
              <h2 className="text-xl font-bold text-foreground mt-8 mb-5">{lang === "ru" ? "Не включено" : "Excludes"}</h2>
              <ul className="space-y-3 text-muted">{(detail?.excludes?.[lang] ?? []).map(entry => <li key={entry}>• {entry}</li>)}</ul>
            </aside>
          </ScrollReveal>
        </div>
      </section>
      {selectedPhoto && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={lang === "ru" ? "Просмотр фото" : "Photo viewer"}
        >
          <button
            type="button"
            onClick={() => setSelectedPhoto(null)}
            className="absolute right-5 top-5 rounded-full bg-white/10 p-3 text-white hover:bg-white/20"
            aria-label={lang === "ru" ? "Закрыть фото" : "Close photo"}
          >
            <X size={24} />
          </button>
          <img
            src={selectedPhoto.src}
            alt={selectedPhoto.label?.[lang] ?? title}
            className="max-h-[90vh] max-w-[95vw] object-contain"
          />
        </div>
      )}
    </PageShell>
  );
}
