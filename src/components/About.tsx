'use client';
import Image from 'next/image';
import { useTranslation } from '../lib/i18n';
import { motion } from 'framer-motion';
import { CheckCircle } from 'lucide-react';

export default function About() {
  const { t } = useTranslation('common');

  return (
    <section id="about" className="py-24 bg-gray-50 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid md:grid-cols-2 gap-16 items-center">

          {/* Left: Image */}
          <motion.div
            className="relative"
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            viewport={{ once: false, amount: 0.25 }}
            transition={{ duration: 0.7 }}
          >
            <div className="absolute -top-8 -left-8 w-64 h-64 rounded-full bg-primary/5 -z-10" />
            <div className="absolute -bottom-4 -right-4 w-40 h-40 rounded-full bg-amber-50 -z-10" />
            <div className="relative rounded-3xl overflow-hidden aspect-[4/5]">
              <Image src={t('about.image')} alt={t('about.imageAlt')} fill
                className="object-cover hover:scale-105 transition-transform duration-700" sizes="(max-width: 768px) 100vw, 50vw" />
            </div>
            <motion.div
              className="absolute -bottom-6 -right-4 md:-right-8 bg-primary text-white px-6 py-5 rounded-2xl shadow-xl"
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: false }}
              transition={{ duration: 0.5, delay: 0.3 }}
            >
              <p className="text-4xl font-bold leading-none" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                {t('about.badge.value')}
              </p>
              <p className="text-white/75 text-xs uppercase tracking-widest mt-1">{t('about.badge.label')}</p>
            </motion.div>
          </motion.div>

          {/* Right: Content */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            whileInView={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            viewport={{ once: false, amount: 0.25 }}
            transition={{ duration: 0.7 }}
          >
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 leading-tight mb-8" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
              {t('about.title')}
            </h2>
            <div className="space-y-4 mb-8">
              {[0, 1, 2].map((i) => (
                <p key={i} className="text-gray-600 leading-relaxed text-base">{t(`about.description.${i}`)}</p>
              ))}
            </div>
            <div className="relative pl-5 border-l-2 border-primary py-2 mb-8">
              <p className="text-gray-800 font-medium italic text-base leading-relaxed">{t('about.mission')}</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {['Private tours', 'Russian-speaking', 'Airport transfer', '24/7 support'].map((feat) => (
                <div key={feat} className="flex items-center gap-2.5">
                  <CheckCircle className="w-4 h-4 text-primary flex-shrink-0" />
                  <span className="text-gray-600 text-sm">{feat}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}