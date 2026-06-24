'use client';
import Image from 'next/image';
import { useTranslation } from '../lib/i18n';
import { motion, AnimatePresence } from 'framer-motion';
import { useCurrency } from '../lib/currency';
import { useState, useRef, useEffect, useCallback } from 'react';
import { ChevronLeft, ChevronRight, ArrowRight, Car, User } from 'lucide-react';

type MediaItem = {
  type: 'image' | 'video';
  src: string;
  label: { en: string; ru: string };
};

type PricingOption = {
  priceUSD: number;
  label: { en: string; ru: string };
  note:  { en: string; ru: string };
};

function MediaSlider({ media, lang, isHovered }: {
  media: MediaItem[];
  lang: 'en' | 'ru';
  isHovered: boolean;
}) {
  const [activeIdx, setActiveIdx] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const current = media[activeIdx];

  const goNext = useCallback(() => {
    setActiveIdx(i => (i + 1) % media.length);
  }, [media.length]);

  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (media.length <= 1) return;
    if (current.type === 'image') {
      timerRef.current = setTimeout(goNext, 6000);
    }
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, [activeIdx, current.type, goNext, media.length]);

  const handleVideoEnded = () => { if (media.length > 1) goNext(); };

  const prev = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (timerRef.current) clearTimeout(timerRef.current);
    setActiveIdx(i => (i - 1 + media.length) % media.length);
  };
  const next = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (timerRef.current) clearTimeout(timerRef.current);
    goNext();
  };

  return (
    <div className="relative w-full h-full overflow-hidden">
      <AnimatePresence mode="wait">
        <motion.div key={activeIdx} className="relative w-full h-full"
          initial={{ opacity: 0, scale: 1.04 }} animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.97 }} transition={{ duration: 0.45 }}>
          {current.type === 'video' ? (
            <video ref={videoRef} src={current.src} className="w-full h-full object-cover"
              autoPlay muted playsInline preload="none" onEnded={handleVideoEnded} />
          ) : (
            <Image src={current.src} alt={current.label[lang]} fill
              className="object-cover transition-transform duration-700"
              style={{ transform: isHovered ? 'scale(1.06)' : 'scale(1)' }}
              sizes="(max-width: 768px) 100vw, 33vw" />
          )}
        </motion.div>
      </AnimatePresence>

      {/* Progress bar foto */}
      {current.type === 'image' && media.length > 1 && (
        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-white/20">
          <motion.div key={activeIdx} className="h-full bg-white/70"
            initial={{ width: '0%' }} animate={{ width: '100%' }}
            transition={{ duration: 6, ease: 'linear' }} />
        </div>
      )}

      {/* Location label */}
      <div className={`absolute bottom-1 left-0 right-0 px-4 py-3 bg-gradient-to-t from-black/70 to-transparent transition-all duration-300 ${isHovered ? 'opacity-100' : 'opacity-0'}`}>
        <p className="text-white text-xs font-medium">📍 {current.label[lang]}</p>
      </div>

      {/* Prev/Next */}
      {media.length > 1 && isHovered && (
        <>
          <button onClick={prev} className="absolute left-3 top-1/2 -translate-y-1/2 w-7 h-7 bg-black/40 hover:bg-black/60 text-white rounded-full flex items-center justify-center transition">
            <ChevronLeft size={14} />
          </button>
          <button onClick={next} className="absolute right-3 top-1/2 -translate-y-1/2 w-7 h-7 bg-black/40 hover:bg-black/60 text-white rounded-full flex items-center justify-center transition">
            <ChevronRight size={14} />
          </button>
        </>
      )}

      {/* Dots */}
      {media.length > 1 && (
        <div className="absolute top-3 left-0 right-0 flex justify-center gap-1">
          {media.map((_, i) => (
            <button key={i}
              onClick={(e) => { e.stopPropagation(); if (timerRef.current) clearTimeout(timerRef.current); setActiveIdx(i); }}
              className={`rounded-full transition-all ${i === activeIdx ? 'bg-white w-4 h-1.5' : 'bg-white/40 w-1.5 h-1.5'}`} />
          ))}
        </div>
      )}
    </div>
  );
}

// ── Komponen satu baris harga ──────────────────────────────────────────────
function PriceRow({ option, currency, lang, formatPrice }: {
  option: PricingOption;
  currency: 'USD' | 'RUB';
  lang: 'en' | 'ru';
  formatPrice: (usd: number, curr: 'USD' | 'RUB') => string;
}) {
  const label = option.label[lang];
  const note  = option.note[lang];
  const isPerson = label.toLowerCase().includes('person') || label.toLowerCase().includes('человека');

  return (
    <div className="flex items-center justify-between py-2.5 px-3 rounded-xl bg-gray-50 border border-gray-100">
      {/* Kiri: ikon + label + note */}
      <div className="flex items-center gap-2 min-w-0">
        <div className={`flex-shrink-0 w-7 h-7 rounded-lg flex items-center justify-center ${isPerson ? 'bg-blue-50 text-blue-500' : 'bg-primary/8 text-primary'}`}>
          {isPerson ? <User size={13} /> : <Car size={13} />}
        </div>
        <div className="min-w-0">
          <p className="text-[11px] font-semibold text-gray-700 leading-tight">{label}</p>
          <p className="text-[10px] text-gray-400 leading-tight truncate">{note}</p>
        </div>
      </div>

      {/* Kanan: harga */}
      <p className="text-base font-bold text-primary flex-shrink-0 ml-2" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
        {formatPrice(option.priceUSD, currency)}
      </p>
    </div>
  );
}

const cardVariants = {
  hidden:   { opacity: 0, y: 40 },
  visible:  (i: number) => ({ opacity: 1, y: 0, transition: { duration: 0.5, delay: i * 0.07 } }),
  exit:     { opacity: 0, y: 20, transition: { duration: 0.3 } },
};

export default function TourPackages() {
  const { t, getHighlights, tourItems, whatsappNumber, i18n } = useTranslation();
  const { currency, rubRate, rateUpdatedAt } = useCurrency();
  const lang = i18n.language as 'en' | 'ru';
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const formatPrice = (priceUSD: number, curr: 'USD' | 'RUB') => {
    if (curr === 'RUB') {
      // Gunakan kurs live dari Frankfurter API, fallback 92
      return new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', maximumFractionDigits: 0 }).format(Math.round(priceUSD * rubRate));
    }
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(priceUSD);
  };

  return (
    <section className="py-24 bg-white" id="tour-packages">
      <div className="max-w-7xl mx-auto px-6">
        <motion.div className="mb-14"
          initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }} viewport={{ once: false, amount: 0.3 }}
          transition={{ duration: 0.6 }}>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <h2 className="text-4xl md:text-6xl font-bold text-gray-900 leading-tight"
              style={{ fontFamily: 'Cormorant Garamond, serif' }}>
              {t('tourPackages.title')}
            </h2>
            <div className="text-right">
              <p className="text-gray-400 text-sm max-w-xs md:text-right">{t('tourPackages.subtitle')}</p>
              {/* Info kurs live — hanya tampil saat mode RUB */}
              {currency === 'RUB' && rateUpdatedAt && (
                <p className="text-[11px] text-primary/70 mt-1">
                  💱 1 USD = {rubRate.toFixed(1)} ₽ &nbsp;·&nbsp;
                  <span className="text-gray-400">updated {rateUpdatedAt}</span>
                </p>
              )}
            </div>
          </div>
        </motion.div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {tourItems.map((pkg, idx) => {
            const title          = t(`tourPackages.items.${idx}.title`);
            const highlights     = getHighlights(pkg.id);
            const media          = (pkg as any).media as MediaItem[];
            const pricingOptions = ((pkg as any).pricingOptions ?? []) as PricingOption[];
            const isHovered      = hoveredId === pkg.id;

            return (
              <motion.div
                key={pkg.id}
                custom={idx}
                variants={cardVariants}
                initial="hidden"
                whileInView="visible"
                exit="exit"
                viewport={{ once: false, amount: 0.15 }}
                className="group relative bg-white rounded-3xl overflow-hidden border border-gray-100 flex flex-col"
                style={{ boxShadow: isHovered ? '0 20px 60px rgba(0,0,0,0.12)' : '0 2px 12px rgba(0,0,0,0.05)' }}
                animate={isHovered ? { y: -6 } : { y: 0 }}
                onHoverStart={() => setHoveredId(pkg.id)}
                onHoverEnd={() => setHoveredId(null)}
              >
                {/* Media */}
                <motion.div className="overflow-hidden flex-shrink-0"
                  animate={{ height: isHovered ? 300 : 240 }}
                  transition={{ duration: 0.35, ease: 'easeInOut' }}>
                  <MediaSlider media={media} lang={lang} isHovered={isHovered} />
                </motion.div>

                {/* Content */}
                <div className="p-5 flex flex-col flex-1">
                  <h3 className="text-xl font-bold text-gray-900 mb-3" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                    {title}
                  </h3>

                  {/* Highlights chips */}
                  <div className="flex flex-wrap gap-1.5 mb-4 flex-1">
                    {highlights.map((item, i) => (
                      <span key={i} className="inline-flex items-center gap-1 px-2.5 py-1 bg-gray-50 text-gray-600 text-xs rounded-full border border-gray-100">
                        <span className="text-primary text-[10px]">✓</span>
                        {item}
                      </span>
                    ))}
                  </div>

                  {/* ── Pricing options ── */}
                  {pricingOptions.length > 0 && (
                    <div className="mt-auto pt-4 border-t border-gray-50 space-y-2">
                      <p className="text-[10px] text-gray-400 uppercase tracking-wider mb-1">
                        {t('tourPackages.startFrom')}
                      </p>
                      {pricingOptions.map((opt, oi) => (
                        <PriceRow
                          key={oi}
                          option={opt}
                          currency={currency}
                          lang={lang}
                          formatPrice={formatPrice}
                        />
                      ))}

                      {/* Book Now CTA */}
                      <a
                        href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(t('tourPackages.bookingMessage', { package: title }))}`}
                        target="_blank" rel="noopener noreferrer"
                        className="mt-2 flex items-center justify-center gap-2 w-full py-2.5 bg-primary text-white text-sm font-semibold rounded-full hover:bg-primary/90 transition-all"
                      >
                        {t('tourPackages.bookNow')} <ArrowRight size={14} />
                      </a>
                    </div>
                  )}

                  {/* Fallback: kalau tidak ada pricingOptions */}
                  {pricingOptions.length === 0 && (
                    <div className="flex items-center justify-between pt-4 border-t border-gray-50 mt-auto">
                      <div>
                        <p className="text-[10px] text-gray-400 uppercase tracking-wider mb-0.5">{t('tourPackages.startFrom')}</p>
                        <p className="text-2xl font-bold text-primary" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                          {formatPrice((pkg as any).priceUSD ?? 0, currency)}
                        </p>
                      </div>
                      <a
                        href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(t('tourPackages.bookingMessage', { package: title }))}`}
                        target="_blank" rel="noopener noreferrer"
                        className="flex items-center gap-2 px-5 py-2.5 bg-primary text-white text-sm font-semibold rounded-full hover:bg-primary/90 transition-all"
                      >
                        {t('tourPackages.bookNow')} <ArrowRight size={14} />
                      </a>
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}