'use client';
import Image from 'next/image';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from '../lib/i18n';
import { ChevronLeft, ChevronRight, X, Star } from 'lucide-react';

type TestimonialItem = {
  name:   string;
  avatar: string;
  tour:   { en: string; ru: string };
  rating: number;
  quote:  { en: string; ru: string };
  full:   { en: string[]; ru: string[] }; // array paragraf
};

// ─── Star Rating ──────────────────────────────────────────────────────────────
function StarRating({ count }: { count: number }) {
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          size={14}
          className={i < count ? 'text-yellow-400 fill-yellow-400' : 'text-white/20'}
        />
      ))}
    </div>
  );
}

// ─── Modal Full Review ────────────────────────────────────────────────────────
function ReviewModal({ item, lang, onClose, t }: {
  item: TestimonialItem;
  lang: 'en' | 'ru';
  onClose: () => void;
  t: (key: string) => string;
}) {
  // Close on Escape key
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    // Prevent body scroll
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handler);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        {/* Backdrop */}
        <motion.div
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          onClick={onClose}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        />

        {/* Modal card */}
        <motion.div
          className="relative bg-white rounded-3xl shadow-2xl max-w-lg w-full max-h-[80vh] flex flex-col overflow-hidden z-10"
          initial={{ opacity: 0, scale: 0.92, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-7 py-5 border-b border-gray-100 flex-shrink-0">
            <div className="flex items-center gap-3">
              <Image
                src={item.avatar}
                alt={item.name}
                width={48}
                height={48}
                className="rounded-full object-cover border-2 border-primary/20"
              />
              <div>
                <p className="font-bold text-gray-900">{item.name}</p>
                <StarRating count={item.rating} />
              </div>
            </div>
            <button
              onClick={onClose}
              className="w-9 h-9 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition text-gray-500"
            >
              <X size={16} />
            </button>
          </div>

          {/* Full review — multi paragraf */}
          <div className="px-7 py-6 overflow-y-auto flex-1">
            <div className="text-primary/15 text-5xl font-bold leading-none mb-2"
              style={{ fontFamily: 'Cormorant Garamond, serif' }}>"</div>

            <div className="space-y-4">
              {(item.full[lang] ?? []).map((para: string, i: number) => (
                <p
                  key={i}
                  className="text-gray-600 text-sm leading-relaxed italic"
                  style={{ fontFamily: 'Cormorant Garamond, serif' }}
                >
                  {para}
                </p>
              ))}
            </div>
          </div>

          {/* Footer */}
          <div className="px-7 py-4 border-t border-gray-100 flex-shrink-0">
            <button
              onClick={onClose}
              className="w-full py-2.5 rounded-full bg-primary text-white text-sm font-semibold hover:bg-primary/90 transition"
            >
              {t('testimonials.close')}
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

// ─── Main ─────────────────────────────────────────────────────────────────────
export default function Testimonials() {
  const { t, testimonialItems, i18n } = useTranslation('common');
  const lang = i18n.language as 'en' | 'ru';

  const [index,       setIndex]       = useState(0);
  const [modalItem,   setModalItem]   = useState<TestimonialItem | null>(null);

  const items = testimonialItems as unknown as TestimonialItem[];

  // Auto-advance
  useEffect(() => {
    if (modalItem) return; // pause saat modal terbuka
    const timer = setInterval(() => setIndex(p => (p + 1) % items.length), 5000);
    return () => clearInterval(timer);
  }, [items.length, modalItem]);

  const handlePrev = () => setIndex(p => (p - 1 + items.length) % items.length);
  const handleNext = () => setIndex(p => (p + 1) % items.length);

  const current = items[index];

  return (
    <>
      <section className="py-24 bg-primary overflow-hidden" id="testimonials">
        <div className="max-w-5xl mx-auto px-6">

          {/* Header */}
          <motion.div
            className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            viewport={{ once: false, amount: 0.3 }}
            transition={{ duration: 0.6 }}
          >
            <h2
              className="text-4xl md:text-6xl font-bold text-white leading-tight"
              style={{ fontFamily: 'Cormorant Garamond, serif' }}
            >
              {t('testimonials.title')}
            </h2>
            <div className="flex gap-3">
              <button onClick={handlePrev}
                className="w-11 h-11 rounded-full border border-white/25 text-white flex items-center justify-center hover:bg-white/15 transition-all">
                <ChevronLeft size={18} />
              </button>
              <button onClick={handleNext}
                className="w-11 h-11 rounded-full bg-white/15 text-white flex items-center justify-center hover:bg-white/25 transition-all">
                <ChevronRight size={18} />
              </button>
            </div>
          </motion.div>

          {/* Card */}
          <AnimatePresence mode="wait">
            <motion.div
              key={index}
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -40 }}
              transition={{ duration: 0.4 }}
              className="bg-white/10 backdrop-blur-sm border border-white/15 rounded-3xl p-8 md:p-12"
            >
              {/* Rating + tour */}
              <div className="flex items-center gap-3 mb-4">
                <StarRating count={current.rating} />
                <span className="text-white/50 text-xs">·</span>
              </div>

              {/* Quote mark */}
              <div className="text-white/20 text-8xl font-bold leading-none mb-2"
                style={{ fontFamily: 'Cormorant Garamond, serif' }}>"</div>

              {/* Short quote */}
              <p className="text-white text-lg md:text-2xl leading-relaxed mb-4 max-w-2xl"
                style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                {current.quote[lang]}
              </p>

              {/* Read more button */}
              <button
                onClick={() => setModalItem(current)}
                className="text-white/60 hover:text-white text-sm underline underline-offset-4 transition mb-8"
              >
                {t('testimonials.readMore')} →
              </button>

              {/* Avatar + name */}
              <div className="flex items-center gap-4">
                <Image
                  src={current.avatar}
                  alt={current.name}
                  width={56}
                  height={56}
                  className="rounded-full object-cover border-2 border-white/25"
                />
                <div>
                  <p className="text-white font-semibold">{current.name}</p>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Dots */}
          <div className="flex gap-2 mt-8 justify-center">
            {items.map((_, idx) => (
              <button key={idx} onClick={() => setIndex(idx)}
                className={`h-1.5 rounded-full transition-all duration-300 ${index === idx ? 'bg-white w-8' : 'bg-white/30 w-2'}`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Modal */}
      {modalItem && (
        <ReviewModal
          item={modalItem}
          lang={lang}
          onClose={() => setModalItem(null)}
          t={t}
        />
      )}
    </>
  );
}