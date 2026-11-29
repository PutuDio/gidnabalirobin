'use client';
import { useTranslation } from '../lib/i18n';
import { Trophy, BadgeCheck, Headset } from 'lucide-react';
import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import WeatherWidget from './WeatherWidget';

export default function Hero() {
  const { t, whatsappNumber } = useTranslation('common');
  // Booking copy comes from feature locale data.
  const waLink = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(t('hero.bookingMessage'))}`;

  return (
    <section className="relative min-h-[720px] h-screen max-h-[960px] flex items-center overflow-hidden">
      {/* Background Video (plays on all devices) */}
      <video
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
        poster="/videos/Bg-banner_poster.webp"
        className="absolute inset-0 w-full h-full object-cover"
      >
        <source src="/videos/Bg_banner.webm" type="video/webm" />
      </video>

      <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/40 to-black/10 z-10" />

      <motion.div
        className="relative z-20 flex flex-col items-start justify-center h-full text-left text-white px-6 md:px-12 lg:px-20 max-w-7xl w-full mx-auto pt-24 md:pt-0"
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1 }}
      >

        <WeatherWidget />

        {/* Headline comes from feature locale data. */}
        <motion.h1
          className="max-w-4xl text-5xl md:text-6xl lg:text-[68px] font-bold mb-6 leading-[1.04] tracking-tight"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.8 }}
        >
          {t('hero.headline')}
        </motion.h1>

        <motion.p
          className="text-lg md:text-xl mb-10 max-w-xl opacity-90 leading-relaxed"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8, duration: 0.6 }}
        >
          {t('hero.subheadline')}
        </motion.p>

        <motion.div
          className="flex flex-col items-start gap-3"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1, duration: 0.6 }}
        >
          <div className="flex flex-col sm:flex-row gap-3">
          <a
            href="#tour-packages"
            className="px-6 py-3 bg-primary text-gray-900 rounded-full font-semibold hover:bg-primary-hover transition-colors"
          >
            {t('hero.exploreTours')}
          </a>
          <a
            href={waLink}
            target="_blank"
            rel="noopener noreferrer"
            className="px-6 py-3 bg-white text-gray-900 rounded-full font-semibold hover:bg-gray-100 transition-colors"
          >
            {t('hero.whatsappBooking')}
          </a>
          </div>
          <div className="mt-4 flex flex-col sm:flex-row sm:flex-wrap gap-x-6 gap-y-3 text-sm text-white/85">
            {[{ label: t('hero.trustPoint1'), Icon: Trophy }, { label: t('hero.trustPoint2'), Icon: BadgeCheck }, { label: t('hero.trustPoint3'), Icon: Headset }].map(({ label, Icon }) => <span key={label} className="inline-flex items-center gap-2"><Icon size={18} aria-hidden="true" className="shrink-0 text-primary" />{label}</span>)}
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
}