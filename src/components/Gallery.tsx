'use client';
import Image from 'next/image';
import { useTranslation } from '../lib/i18n';
import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Volume2, VolumeX, ChevronLeft, ChevronRight } from 'lucide-react';

type ImgItem = { img: string; en: string; ru: string };
type VidItem = { src: string; en: string; ru: string };

// ─── Draggable + Auto-Scroll Photo Strip ─────────────────────────────────────
function PhotoStrip({ items, lang, reverse = false }: {
  items: ImgItem[];
  lang: 'en' | 'ru';
  reverse?: boolean;
}) {
  const trackRef   = useRef<HTMLDivElement>(null);
  const posRef     = useRef(0);
  const pauseRef   = useRef(false);
  const rafRef     = useRef<number>(0);
  const dragRef    = useRef({ dragging: false, startX: 0, startPos: 0 });
  const SPEED      = 0.5;

  // Duplikat item agar seamless + memenuhi layar lebar
  const MIN = 16;
  const base: ImgItem[] = [];
  while (base.length < MIN) base.push(...items);
  const looped = [...base, ...base];

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const half = () => track.scrollWidth / 2;
    posRef.current = half();
    track.style.transform = `translateX(-${posRef.current}px)`;

    const tick = () => {
      if (!pauseRef.current) {
        posRef.current += reverse ? -SPEED : SPEED;
        const h = half();
        if (posRef.current >= h * 1.5) posRef.current -= h;
        if (posRef.current <= h * 0.5) posRef.current += h;
        track.style.transform = `translateX(-${posRef.current}px)`;
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [reverse, items]);

  // ── Mouse drag ──
  const onMouseDown = (e: React.MouseEvent) => {
    pauseRef.current = true;
    dragRef.current = { dragging: true, startX: e.clientX, startPos: posRef.current };
  };
  const onMouseMove = (e: React.MouseEvent) => {
    if (!dragRef.current.dragging) return;
    const dx = e.clientX - dragRef.current.startX;
    posRef.current = dragRef.current.startPos - dx;
    if (trackRef.current) trackRef.current.style.transform = `translateX(-${posRef.current}px)`;
  };
  const onMouseUp = () => {
    dragRef.current.dragging = false;
    pauseRef.current = false;
  };

  // ── Touch drag ──
  const onTouchStart = (e: React.TouchEvent) => {
    pauseRef.current = true;
    dragRef.current = { dragging: true, startX: e.touches[0].clientX, startPos: posRef.current };
  };
  const onTouchMove = (e: React.TouchEvent) => {
    if (!dragRef.current.dragging) return;
    const dx = e.touches[0].clientX - dragRef.current.startX;
    posRef.current = dragRef.current.startPos - dx;
    if (trackRef.current) trackRef.current.style.transform = `translateX(-${posRef.current}px)`;
  };
  const onTouchEnd = () => {
    dragRef.current.dragging = false;
    pauseRef.current = false;
  };

  return (
    <div
      className="overflow-hidden w-full select-none cursor-grab active:cursor-grabbing"
      onMouseDown={onMouseDown}
      onMouseMove={onMouseMove}
      onMouseUp={onMouseUp}
      onMouseLeave={onMouseUp}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
    >
      <div
        ref={trackRef}
        className="flex gap-2 md:gap-3"
        style={{ width: 'max-content', willChange: 'transform' }}
      >
        {looped.map((item, idx) => (
          <div
            key={idx}
            className="relative flex-shrink-0 rounded-xl md:rounded-2xl overflow-hidden group"
            style={{ width: 'clamp(160px, 35vw, 288px)', height: 'clamp(110px, 24vw, 200px)' }}
          >
            <Image
              src={item.img}
              alt={item[lang]}
              draggable={false}
              fill
              className="object-cover transition-transform duration-700 group-hover:scale-110 pointer-events-none"
              sizes="(max-width: 768px) 35vw, 288px"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <p className="absolute bottom-2 left-2 right-2 text-white text-[10px] md:text-xs font-semibold opacity-0 group-hover:opacity-100 transition-opacity duration-300 drop-shadow">
              📍 {item[lang]}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Video Slider ─────────────────────────────────────────────────────────────
// Hanya 1 video yang play di satu waktu; auto-play saat section masuk viewport
function VideoSlider({ videos, lang }: { videos: VidItem[]; lang: 'en' | 'ru' }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [muted,     setMuted]     = useState(true);
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : false
  );

  const mobileRef   = useRef<HTMLVideoElement | null>(null);
  const desktopRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const sectionRef  = useRef<HTMLDivElement>(null);
  const visibleRef  = useRef(false);

  // ── Helper: paksa mute + pause SEMUA video kecuali index tertentu ──
  const muteAndPauseAll = (exceptIdx = -1) => {
    desktopRefs.current.forEach((v, i) => {
      if (!v) return;
      if (i !== exceptIdx) { v.pause(); v.muted = true; }
    });
    if (mobileRef.current && exceptIdx !== -999) {
      mobileRef.current.pause();
      mobileRef.current.muted = true;
    }
  };

  // ── Deteksi ukuran layar ──
  useEffect(() => {
    const check = () => setIsDesktop(window.innerWidth >= 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  // ── Intersection Observer: auto-play saat section masuk viewport ──
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const obs = new IntersectionObserver(([entry]) => {
      visibleRef.current = entry.isIntersecting;

      if (entry.isIntersecting) {
        // Masuk viewport → play video aktif
        if (isDesktop) {
          const v = desktopRefs.current[activeIdx];
          if (v) { v.muted = muted; v.play().catch(() => {}); }
        } else {
          const mv = mobileRef.current;
          if (mv) { mv.muted = muted; mv.play().catch(() => {}); }
        }
      } else {
        // Keluar viewport → pause semua + mute agar tidak ada audio bocor
        muteAndPauseAll();
      }
    }, { threshold: 0.25 });

    obs.observe(section);
    return () => obs.disconnect();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isDesktop, activeIdx, muted]);

  // ── Page Visibility API: pause saat tab tersembunyi ──
  useEffect(() => {
    const onVisChange = () => {
      if (document.hidden) {
        muteAndPauseAll();
      } else if (visibleRef.current) {
        // Tab kembali aktif & section masih terlihat → resume
        if (isDesktop) {
          const v = desktopRefs.current[activeIdx];
          if (v) { v.muted = muted; v.play().catch(() => {}); }
        } else {
          const mv = mobileRef.current;
          if (mv) { mv.muted = muted; mv.play().catch(() => {}); }
        }
      }
    };
    document.addEventListener('visibilitychange', onVisChange);
    return () => document.removeEventListener('visibilitychange', onVisChange);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isDesktop, activeIdx, muted]);

  // ── Play/pause saat activeIdx atau isDesktop berubah ──
  useEffect(() => {
    if (isDesktop) {
      // Pastikan mobile tidak punya audio
      if (mobileRef.current) {
        mobileRef.current.pause();
        mobileRef.current.muted = true;
      }
      // Pause & mute semua desktop dulu, lalu play yang aktif
      desktopRefs.current.forEach((v, i) => {
        if (!v) return;
        v.muted = true;           // mute semua dulu → cegah double audio
        if (i !== activeIdx) v.pause();
      });
      const active = desktopRefs.current[activeIdx];
      if (active) {
        active.currentTime = 0;
        active.muted = muted;     // baru set mute sesuai state
        if (visibleRef.current) active.play().catch(() => {});
      }
    } else {
      // Pause & mute semua desktop
      desktopRefs.current.forEach(v => { if (v) { v.pause(); v.muted = true; } });
      // Mobile: key={activeIdx} sudah remount → play langsung via autoPlay attr
      // tapi kita tetap trigger manual untuk keamanan
      const mv = mobileRef.current;
      if (mv) {
        mv.muted = muted;
        if (visibleRef.current) mv.play().catch(() => {});
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeIdx, isDesktop]);

  // ── Sync mute hanya ke video aktif (bukan semua) ──
  useEffect(() => {
    if (isDesktop) {
      // Pastikan semua non-aktif tetap muted
      desktopRefs.current.forEach((v, i) => {
        if (!v) return;
        v.muted = i === activeIdx ? muted : true;
      });
    } else {
      if (mobileRef.current) mobileRef.current.muted = muted;
    }
  }, [muted, activeIdx, isDesktop]);

  // ── Auto-advance: desktop ──
  useEffect(() => {
    if (!isDesktop) return;
    const v = desktopRefs.current[activeIdx];
    if (!v) return;
    const onEnded = () => {
      if (visibleRef.current) setActiveIdx(i => (i + 1) % videos.length);
    };
    v.addEventListener('ended', onEnded);
    return () => v.removeEventListener('ended', onEnded);
  }, [activeIdx, isDesktop, videos.length]);

  // ── Auto-advance: mobile ──
  useEffect(() => {
    if (isDesktop) return;
    const v = mobileRef.current;
    if (!v) return;
    const onEnded = () => {
      if (visibleRef.current) setActiveIdx(i => (i + 1) % videos.length);
    };
    v.addEventListener('ended', onEnded);
    return () => v.removeEventListener('ended', onEnded);
  }, [activeIdx, isDesktop, videos.length]);

  // ── Touch swipe ──
  const touchRef = useRef({ startX: 0, startY: 0 });
  const onTouchStart = (e: React.TouchEvent) => {
    touchRef.current = { startX: e.touches[0].clientX, startY: e.touches[0].clientY };
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    const dx = e.changedTouches[0].clientX - touchRef.current.startX;
    const dy = Math.abs(e.changedTouches[0].clientY - touchRef.current.startY);
    if (Math.abs(dx) > 40 && dy < 60) {
      if (dx < 0) setActiveIdx(i => (i + 1) % videos.length);
      else        setActiveIdx(i => (i - 1 + videos.length) % videos.length);
    }
  };

  const prev = () => setActiveIdx(i => (i - 1 + videos.length) % videos.length);
  const next = () => setActiveIdx(i => (i + 1) % videos.length);

  // ── Desktop: urutan tampil selalu tempatkan activeIdx di slot tengah ──
  const centerSlot = Math.floor(videos.length / 2);
  const displayOrder = Array.from({ length: videos.length }, (_, slot) =>
    (activeIdx - centerSlot + slot + videos.length) % videos.length
  );

  return (
    <div ref={sectionRef}>

      {/* ── Mobile: 1 video, key remount tiap ganti ── */}
      <div
        className="block md:hidden"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        {/* Wrapper tengah + arrow kiri-kanan di samping card */}
        <div className="flex items-center justify-center gap-3 px-4">
          {/* Arrow Prev */}
          <button
            onClick={prev}
            className="flex-shrink-0 p-2 rounded-full bg-white/10 active:bg-white/25 text-white border border-white/20 touch-manipulation"
          >
            <ChevronLeft size={18} />
          </button>

          {/* Video card */}
          <div
            className="relative rounded-2xl overflow-hidden bg-black flex-shrink-0"
            style={{ width: 'min(72vw, 260px)', aspectRatio: '9/16' }}
          >
            <video
              key={activeIdx}
              ref={mobileRef}
              src={videos[activeIdx].src}
              className="w-full h-full object-cover"
              playsInline
              muted={muted}
              autoPlay
              preload="none"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent pointer-events-none" />
            <p className="absolute bottom-4 left-0 right-0 text-center text-white text-xs font-bold drop-shadow px-3 leading-snug">
              {videos[activeIdx][lang]}
            </p>

            {/* Mute button */}
            <button
              onClick={() => setMuted(m => !m)}
              className="absolute top-3 right-3 p-2 rounded-full bg-black/50 text-white border border-white/20 touch-manipulation"
            >
              {muted ? <VolumeX size={14} /> : <Volume2 size={14} />}
            </button>

            {/* Progress dots di dalam card (bawah judul) */}
            <div className="absolute bottom-12 left-0 right-0 flex justify-center gap-1.5">
              {videos.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setActiveIdx(i)}
                  className={`rounded-full transition-all duration-300 touch-manipulation ${
                    i === activeIdx ? 'bg-white w-5 h-1.5' : 'bg-white/40 w-1.5 h-1.5'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Arrow Next */}
          <button
            onClick={next}
            className="flex-shrink-0 p-2 rounded-full bg-white/10 active:bg-white/25 text-white border border-white/20 touch-manipulation"
          >
            <ChevronRight size={18} />
          </button>
        </div>

        <p className="text-center text-white/40 text-xs mt-3">← swipe to browse →</p>
      </div>

      {/* ── Desktop: centered carousel — active selalu di tengah ── */}
      <div className="hidden md:block">
        {/* Wrapper posisi relatif untuk mute button */}
        <div className="relative">

          {/* Mute button — pojok kanan atas, di luar flex track */}
          <button
            onClick={() => setMuted(m => !m)}
            className="absolute -top-2 right-4 z-50 p-2 rounded-full bg-black/50 hover:bg-black/70 text-white border border-white/20 transition"
          >
            {muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
          </button>

          {/* Flex track: displayOrder memastikan activeIdx selalu di slot tengah */}
          <div className="flex items-center justify-center gap-4 overflow-visible px-4">
            {displayOrder.map((vidIdx, slotIdx) => {
              const isActive  = vidIdx === activeIdx;
              const absDist   = Math.abs(slotIdx - centerSlot);
              return (
                <motion.div
                  key={vidIdx}
                  layout
                  className="relative flex-shrink-0 rounded-2xl overflow-hidden cursor-pointer"
                  style={{ aspectRatio: '9/16' }}
                  animate={{
                    width:   isActive ? 260 : absDist === 1 ? 185 : 140,
                    scale:   isActive ? 1   : absDist === 1 ? 0.88 : 0.70,
                    opacity: isActive ? 1   : absDist === 1 ? 0.55 : 0.28,
                    zIndex:  isActive ? 10  : absDist === 1 ? 5    : 1,
                  }}
                  transition={{
                    layout:  { duration: 0.45, ease: 'easeInOut' },
                    default: { duration: 0.45, ease: 'easeInOut' },
                  }}
                  onClick={() => { if (!isActive) setActiveIdx(vidIdx); }}
                >
                  <video
                    ref={el => { desktopRefs.current[vidIdx] = el; }}
                    src={videos[vidIdx].src}
                    className="w-full h-full object-cover"
                    playsInline
                    muted
                    preload="none"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/10 pointer-events-none" />
                  <motion.p
                    className="absolute bottom-4 left-0 right-0 px-4 text-white text-sm font-bold text-center drop-shadow"
                    animate={{ opacity: isActive ? 1 : 0, y: isActive ? 0 : 8 }}
                    transition={{ duration: 0.3 }}
                  >
                    {videos[vidIdx][lang]}
                  </motion.p>
                  {isActive && (
                    <div className="absolute inset-0 rounded-2xl pointer-events-none"
                      style={{ boxShadow: '0 0 0 3px rgba(255,255,255,0.8), 0 8px 32px rgba(0,0,0,0.4)' }} />
                  )}
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ── Controls desktop: arrows + dots ── */}
      <div className="hidden md:flex items-center justify-center gap-4 mt-6">
        <button onClick={prev}
          className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white border border-white/20 transition touch-manipulation">
          <ChevronLeft size={18} />
        </button>
        <div className="flex gap-2">
          {videos.map((_, i) => (
            <button key={i} onClick={() => setActiveIdx(i)}
              className={`rounded-full transition-all duration-300 touch-manipulation ${i === activeIdx ? 'bg-white w-6 h-2' : 'bg-white/40 w-2 h-2'}`} />
          ))}
        </div>
        <button onClick={next}
          className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white border border-white/20 transition touch-manipulation">
          <ChevronRight size={18} />
        </button>
      </div>
    </div>
  );
}

// ─── Main Gallery ─────────────────────────────────────────────────────────────
export default function Gallery() {
  const { t, galleryImages, galleryVideos, i18n } = useTranslation('common');
  const lang = i18n.language as 'en' | 'ru';

  const imgs = galleryImages as ImgItem[];

  // Bagi foto ke 3 baris otomatis
  const per  = Math.ceil(imgs.length / 3);
  const rows: { items: ImgItem[]; reverse: boolean }[] = [
    { items: imgs.slice(0, per),        reverse: false },
    { items: imgs.slice(per, per * 2),  reverse: true  },
    { items: imgs.slice(per * 2),       reverse: false },
  ];

  return (
    <section className="py-16 md:py-20 bg-primary overflow-hidden" id="gallery">

      {/* Header */}
      <motion.div
        className="max-w-7xl mx-auto px-4 mb-8 md:mb-10 text-center"
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 20 }}
        viewport={{ once: false, amount: 0.3 }}
        transition={{ duration: 0.6 }}
      >
        <h2
          className="text-3xl md:text-5xl font-bold text-white mb-2"
          style={{ fontFamily: 'Cormorant Garamond, serif' }}
        >
          {t('gallery.title')}
        </h2>
        <p className="text-gray-500 text-sm md:text-base">{t('gallery.subtitle')}</p>
      </motion.div>

      {/* Label foto */}
      <p className="text-[10px] md:text-xs font-semibold uppercase tracking-widest text-gray-400 text-center mb-4">
        {t('gallery.photosLabel')}
      </p>

      {/* 3 baris foto — drag + auto-scroll */}
      <div className="flex flex-col gap-2 md:gap-3 mb-12 md:mb-16">
        {rows.map((row, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: row.reverse ? 40 : -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: row.reverse ? 20 : -20 }}
            viewport={{ once: false, amount: 0.2 }}
            transition={{ duration: 0.6, delay: i * 0.08 }}
          >
            <PhotoStrip items={row.items} lang={lang} reverse={row.reverse} />
          </motion.div>
        ))}
      </div>

      {/* Video section */}
      <div className="bg-primary py-12 md:py-16 px-4">
        <motion.div
          className="text-center mb-8 md:mb-10"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 10 }}
          viewport={{ once: false, amount: 0.3 }}
          transition={{ duration: 0.6 }}
        >
          <p className="text-[10px] md:text-xs font-semibold uppercase tracking-widest text-white/50 mb-2">
            {t('gallery.videosLabel')}
          </p>
          <h3
            className="text-2xl md:text-3xl font-bold text-white"
            style={{ fontFamily: 'Cormorant Garamond, serif' }}
          >
            {t('gallery.subtitle')}
          </h3>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          viewport={{ once: false, amount: 0.2 }}
          transition={{ duration: 0.7, delay: 0.15 }}
        >
          <VideoSlider videos={galleryVideos as VidItem[]} lang={lang} />
        </motion.div>
      </div>
    </section>
  );
}