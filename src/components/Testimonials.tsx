'use client';
import Image from 'next/image';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ScrollReveal from './ScrollReveal';
import { useTranslation } from '../lib/i18n';
import { ChevronLeft, ChevronRight, X, Star, Send } from 'lucide-react';

type TestimonialItem = {
  id?: string;
  name: string;
  avatar: string;
  avatarEmoji?: string;
  avatarId?: string;
  tour: { en: string; ru: string };
  rating: number;
  quote: { en: string; ru: string };
  full: { en: string[]; ru: string[] };
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(p => !['&', 'and', 'и', 'dan', '+'].includes(p.toLowerCase()));
  if (parts.length === 0) return 'G';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function AvatarVisual({ item, size = 56 }: { item: TestimonialItem; size?: number }) {
  if (item.avatar && item.avatar.startsWith('/img/TsProfile/')) {
    return (
      <Image
        src={item.avatar}
        alt={item.name}
        width={size}
        height={size}
        className="rounded-full object-cover border-2 border-border shrink-0"
        style={{ width: size, height: size }}
      />
    );
  }

  const initials = getInitials(item.name);
  return (
    <div
      style={{ width: size, height: size }}
      className="rounded-full bg-gray-900 text-primary font-bold flex items-center justify-center text-sm md:text-base border-2 border-primary/30 shrink-0 shadow-sm select-none"
      aria-label={item.name}
    >
      {initials}
    </div>
  );
}

function extractFirstSentence(text: string): string {
  const trimmed = text.trim();
  if (!trimmed) return '';

  const sentenceEndPattern = /([.!?])(?:\s+|$)/g;
  let match: RegExpExecArray | null;
  let lastIndex = 0;
  const sentences: string[] = [];

  while ((match = sentenceEndPattern.exec(trimmed)) !== null) {
    const candidate = trimmed.slice(lastIndex, match.index + 1).trim();
    if (/\b(?:mr|mrs|ms|dr|st|etc|т\.д|т\.п|г)\.$/i.test(candidate)) {
      lastIndex = match.index + match[0].length;
      continue;
    }
    sentences.push(candidate);
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < trimmed.length) {
    const remainder = trimmed.slice(lastIndex).trim();
    if (remainder) sentences.push(remainder);
  }
  if (sentences.length === 0) sentences.push(trimmed);

  const first = sentences[0];
  const firstWordCount = first.split(/\s+/).length;
  const firstIsInformative = first.length >= 45 && firstWordCount >= 8;
  let preview = first;

  if (!firstIsInformative) {
    for (const sentence of sentences.slice(1, 3)) {
      const candidate = `${preview} ${sentence}`;
      if (candidate.length > 160 && preview.length >= 45) break;
      preview = candidate;
      if (preview.length >= 45 && preview.split(/\s+/).length >= 8) break;
    }
  }

  if (preview.length > 160) {
    preview = preview.slice(0, 160).replace(/\s+\S*$/, '').trimEnd() + '...';
  }
  return preview;
}

function splitIntoParagraphs(text: string): string[] {
  const parts = text.split(/\r?\n+/).map(p => p.trim()).filter(Boolean);
  if (parts.length > 0) return parts;
  return [text.trim()];
}

type ApprovedReview = { id: number; name: string; rating: number; message: string; language: 'en' | 'ru' };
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
              <AvatarVisual item={item} size={48} />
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

function ReviewForm({ t, lang }: { t: (key: string) => string; lang: 'en' | 'ru' }) {
  const [name, setName] = useState('');
  const [rating, setRating] = useState(0);
  const [message, setMessage] = useState('');
  const [ratingError, setRatingError] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState(false);
  const emojis = ['😡', '🙁', '😐', '🙂', '🤩'];

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!name.trim() || rating === 0 || !message.trim()) {
      setRatingError(rating === 0);
      return;
    }
    setSubmitError(false);
    try {
      const response = await fetch('/api/testimonials', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ name: name.trim(), rating, message: message.trim(), language: lang }),
      });
      if (!response.ok) throw new Error('Review submission failed');
      setSubmitted(true);
    } catch {
      setSubmitError(true);
    }
  };

  return (
    <div className="review-form-card mt-12 mx-auto max-w-xl rounded-2xl border border-border p-5 md:p-7">
      <h3 className="text-2xl font-bold mb-2">{t('testimonials.reviewForm.title')}</h3>
      <p className="review-form-muted text-sm mb-6">{t('testimonials.reviewForm.description')}</p>
      {submitted ? (
        <div className="rounded-xl bg-primary/20 p-5 flex items-center gap-3.5" role="status">
          <div className="h-11 w-11 rounded-full bg-gray-900 text-primary font-bold flex items-center justify-center text-sm border-2 border-primary/30 shrink-0">
            {getInitials(name)}
          </div>
          <p className="text-sm font-medium text-gray-900">{t('testimonials.reviewForm.success')}</p>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-5">
          <label className="block text-sm font-medium">
            {t('testimonials.reviewForm.name')}
            <div className="mt-2 flex items-center gap-3">
              <div
                className="h-11 w-11 rounded-full bg-gray-900 text-primary font-bold flex items-center justify-center text-sm border-2 border-primary/30 shrink-0 select-none shadow-sm"
                aria-hidden="true"
              >
                {getInitials(name)}
              </div>
              <input
                required
                value={name}
                onChange={event => setName(event.target.value)}
                placeholder={lang === 'ru' ? 'Ваше имя' : 'Your name'}
                className="review-form-input flex-1 rounded-xl border border-border px-4 py-3"
              />
            </div>
          </label>

          <fieldset>
            <legend className="text-sm font-medium mb-3">{t('testimonials.reviewForm.rating')}</legend>
            <div className="grid grid-cols-5 gap-1 sm:gap-2">
              {emojis.map((emoji, index) => {
                const value = index + 1;
                return (
                  <button
                    key={emoji}
                    type="button"
                    aria-label={`${value} ${t('testimonials.reviewForm.stars')}`}
                    aria-pressed={rating === value}
                    onClick={() => { setRating(value); setRatingError(false); }}
                    className={`flex flex-col items-center gap-1 rounded-xl p-2 transition-colors ${rating === value ? 'bg-primary/20 ring-2 ring-primary' : 'text-gray-400 hover:bg-neutral'}`}
                  >
                    <span className={`flex h-11 w-11 items-center justify-center rounded-full text-2xl ${rating === value ? 'bg-primary/40' : 'bg-neutral'}`}>{emoji}</span>
                    <span className={`text-[10px] font-medium sm:text-xs ${rating === value ? 'text-gray-900 font-bold' : 'text-gray-500'}`}>{t(`testimonials.reviewForm.levels.${value}`)}</span>
                  </button>
                );
              })}
            </div>
            {ratingError && <p className="mt-2 text-sm text-red-600" role="alert">{t('testimonials.reviewForm.ratingRequired')}</p>}
          </fieldset>

          <label className="block text-sm font-medium">
            {t('testimonials.reviewForm.message')}
            <textarea
              required
              value={message}
              onChange={event => setMessage(event.target.value)}
              rows={5}
              placeholder={t('testimonials.reviewForm.placeholder')}
              className="review-form-input mt-2 w-full resize-y rounded-xl border border-border px-4 py-3"
            />
          </label>

          {submitError && <p className="text-sm text-red-600" role="alert">{t('testimonials.reviewForm.submitError')}</p>}

          <button
            type="submit"
            disabled={!name.trim() || rating === 0 || !message.trim()}
            className="mx-auto flex items-center gap-2 rounded-full bg-primary px-7 py-3 text-sm font-semibold text-gray-900 hover:bg-primary-hover transition disabled:cursor-not-allowed disabled:opacity-40 shadow-sm"
          >
            <Send size={16} />
            {t('testimonials.reviewForm.submit')}
          </button>
        </form>
      )}
    </div>
  );
}


// ─── Main ─────────────────────────────────────────────────────────────────────
export default function Testimonials({ showForm = false }: { showForm?: boolean }) {
  const { t, i18n } = useTranslation('common');
  const lang = i18n.language as 'en' | 'ru';

  const [index, setIndex] = useState(0);
  const [modalItem, setModalItem] = useState<TestimonialItem | null>(null);
  const [items, setItems] = useState<TestimonialItem[]>([]);
  useEffect(() => {
    fetch('/api/testimonials')
      .then(response => response.ok ? response.json() : Promise.reject(new Error('testimonials request failed')))
      .then(data => setItems((data.testimonials as ApprovedReview[]).map(review => {
        const quoteText = extractFirstSentence(review.message);
        const fullParagraphs = splitIntoParagraphs(review.message);
        return {
          id: `database-${review.id}`,
          name: review.name,
          avatar: '',
          avatarId: '',
          tour: { en: '', ru: '' },
          rating: review.rating,
          quote: { en: quoteText, ru: quoteText },
          full: { en: fullParagraphs, ru: fullParagraphs },
        };
      })))
      .catch(error => console.warn('Approved testimonials unavailable:', error));
  }, []);
  useEffect(() => {
    setIndex(current => Math.min(current, Math.max(items.length - 1, 0)));
  }, [items.length]);
  useEffect(() => {
    if (modalItem || items.length < 2) return;
    const timer = setInterval(() => setIndex(p => (p + 1) % items.length), 5000);
    return () => clearInterval(timer);
  }, [items.length, modalItem]);

  const handlePrev = () => setIndex(p => items.length ? (p - 1 + items.length) % items.length : 0);
  const handleNext = () => setIndex(p => items.length ? (p + 1) % items.length : 0);

  const current = items[index];
  const hasMore = Boolean(
    current?.full?.[lang] && (
      current.full[lang].length > 1 || current.full[lang][0]?.trim() !== current.quote[lang]?.trim()
    )
  );
  if (!current) {
    return (
      <section className="py-24 md:py-32 bg-white overflow-hidden" id="testimonials">
        <div className="max-w-5xl mx-auto px-6">
          <h2 className="text-4xl md:text-6xl font-bold text-gray-900 leading-tight tracking-tight" style={{ fontFamily: 'Outfit, sans-serif' }}>
            {t('testimonials.title')}
          </h2>
          <p className="mt-8 text-muted">{t('testimonials.empty')}</p>
        </div>
        {showForm && <ReviewForm t={t} lang={lang} />}
      </section>
    );
  }

  return (
    <>
      <section className="py-24 md:py-32 bg-white overflow-hidden" id="testimonials">
        <div className="max-w-5xl mx-auto px-6">

          {/* Header */}
          <ScrollReveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <h2 className="text-4xl md:text-6xl font-bold text-gray-900 leading-tight tracking-tight" style={{ fontFamily: 'Outfit, sans-serif' }}>
              {t('testimonials.title')}
            </h2>
            <div className="flex gap-3">
              <button onClick={handlePrev} aria-label="Previous review"
                className="w-11 h-11 rounded-full border border-border text-gray-900 flex items-center justify-center hover:bg-neutral transition-all">
                <ChevronLeft size={18} />
              </button>
              <button onClick={handleNext} aria-label="Next review"
                className="w-11 h-11 rounded-full bg-primary text-gray-900 flex items-center justify-center hover:bg-primary-hover transition-all">
                <ChevronRight size={18} />
              </button>
            </div>
          </ScrollReveal>

          {/* Card */}
          <AnimatePresence mode="wait">
            <motion.div
              key={index}
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -40 }}
              transition={{ duration: 0.4 }}
              className="bg-neutral border border-border rounded-2xl p-8 md:p-12"
            >
              {/* Rating + tour */}
              <div className="flex items-center gap-3 mb-4">
                <StarRating count={current.rating} />
                <span className="text-muted text-xs">·</span>
              </div>

              {/* Quote mark */}
              <div className="text-primary/40 text-8xl font-bold leading-none mb-2" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                "
              </div>

              {/* Short quote */}
              <p className={`text-gray-900 text-lg md:text-2xl leading-relaxed max-w-2xl ${hasMore ? 'mb-4' : 'mb-8'}`} style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                {current.quote[lang]}
              </p>

              {/* Read more button */}
              {hasMore && (
                <button
                  onClick={() => setModalItem(current)}
                  className="text-muted hover:text-gray-900 text-sm underline underline-offset-4 transition mb-8 block"
                >
                  {t('testimonials.readMore')} →
                </button>
              )}

              {/* Avatar + name */}
              <div className="flex items-center gap-4">
                <AvatarVisual item={current} />
                <div>
                  <p className="text-gray-900 font-semibold">{current.name}</p>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Dots */}
          <div className="flex gap-2 mt-8 justify-center">
            {items.map((_, idx) => (
              <button key={idx} onClick={() => setIndex(idx)} aria-label={`Go to review ${idx + 1}`}
                className={`h-1.5 rounded-full transition-all duration-300 ${index === idx ? 'bg-primary w-8' : 'bg-border w-2'}`}
              />
            ))}
          </div>
        </div>
        {showForm && <ReviewForm t={t} lang={lang} />}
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