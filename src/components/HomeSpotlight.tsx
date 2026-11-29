'use client';

import { useEffect, useRef } from 'react';
import { useTranslation } from '../lib/i18n';
import ScrollReveal from './ScrollReveal';
export default function HomeSpotlight() {
  const { t } = useTranslation('common');
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    void videoRef.current?.play();
  }, []);

  return (
    <section className="bg-white py-20 md:py-28">
      <ScrollReveal className="max-w-7xl mx-auto px-6 grid md:grid-cols-2 gap-10 items-center">
        <video ref={videoRef} className="w-full max-w-[260px] md:max-w-[280px] mx-auto aspect-[9/16] object-cover rounded-2xl" src="/videos/Gallery_Video.mp4" autoPlay muted loop controls playsInline preload="metadata" />
        <div>
          <h2 className="text-4xl md:text-6xl font-bold text-gray-900 tracking-tight mb-5" style={{ fontFamily: 'Outfit, sans-serif' }}>
            {t('home.spotlightTitle')}
          </h2>
          <p className="text-muted leading-relaxed max-w-lg">{t('home.spotlightDescription')}</p>
        </div>
      </ScrollReveal>
    </section>
  );
}
