'use client';
import { useTranslation } from '../lib/i18n';
import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';

export default function Hero() {
  const { t, whatsappNumber } = useTranslation('common');
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  // ✅ FIX: headline & waMessage dari common.json via t(), tidak ada hardcode bahasa
  const waLink = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(t('hero.bookingMessage'))}`;

  return (
    <section className="relative h-screen flex items-center justify-center overflow-hidden">
      {/* Background Video (desktop only) / Poster Image (mobile) */}
      {isMobile ? (
        <img
          src="https://res.cloudinary.com/dbp4k7mal/video/upload/so_0,w_800,q_auto/v1780287899/Bali_xdjq0y.jpg"
          alt="Bali landscape"
          className="absolute inset-0 w-full h-full object-cover"
        />
      ) : (
        <video
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          poster="https://res.cloudinary.com/dbp4k7mal/video/upload/so_0,w_1280,q_auto/v1780287899/Bali_xdjq0y.jpg"
          className="absolute inset-0 w-full h-full object-cover"
        >
          <source src="/videos/Bali_xdjq0y.mp4" type="video/mp4" />
        </video>
      )}

      <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/20 z-10" />

      <motion.div
        className="relative z-20 flex flex-col items-center justify-center h-full text-center text-white px-6 max-w-4xl mx-auto"
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1 }}
      >

        {/* ✅ FIX: headline dari common.json */}
        <motion.h1
          className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6 leading-tight"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.8 }}
        >
          {t('hero.headline')}
        </motion.h1>

        <motion.p
          className="text-lg md:text-xl mb-10 max-w-2xl opacity-90"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8, duration: 0.6 }}
        >
          {t('hero.subheadline')}
        </motion.p>

        <motion.div
          className="flex flex-col sm:flex-row gap-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1, duration: 0.6 }}
        >
          <a
            href="#tour-packages"
            className="px-8 py-3 bg-primary text-white rounded-xl font-semibold shadow-lg hover:bg-primary/90 transition"
          >
            {t('hero.exploreTours')}
          </a>
          <a
            href={waLink}
            target="_blank"
            rel="noopener noreferrer"
            className="px-8 py-3 bg-green-600 text-white rounded-xl font-semibold shadow-lg hover:bg-green-700 transition"
          >
            {t('hero.whatsappBooking')}
          </a>
        </motion.div>
      </motion.div>
    </section>
  );
}