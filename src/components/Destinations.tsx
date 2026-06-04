'use client';
import Image from 'next/image';
import { useTranslation } from '../lib/i18n';
import { motion } from 'framer-motion';
import { MapPin } from 'lucide-react';

// Animasi masuk & keluar saat scroll
const cardVariants = {
  hidden:  { opacity: 0, y: 50 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { duration: 0.6, delay: i * 0.12, ease: 'easeOut' }
  }),
  exit: { opacity: 0, y: 30, transition: { duration: 0.3 } }
};

export default function Destinations() {
  const { t, destinationItems, i18n } = useTranslation('common');
  const lang = i18n.language as 'en' | 'ru';

  // Hanya tampilkan 3 item pertama
  const items = destinationItems.slice(0, 3);

  return (
    <section className="py-24 bg-gray-50" id="destinations">
      <div className="max-w-7xl mx-auto px-6">
        {/* Header */}
        <motion.div
          className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          viewport={{ once: false, amount: 0.3 }}
          transition={{ duration: 0.6 }}
        >
          <h2
            className="text-4xl md:text-6xl font-bold text-gray-900 leading-tight"
            style={{ fontFamily: 'Cormorant Garamond, serif' }}
          >
            {t('destinations.title')}
          </h2>
          <p className="text-gray-500 text-sm md:text-base max-w-xs md:text-right">
            Discover Bali's most iconic destinations
          </p>
        </motion.div>

        {/* 3 kartu — grid rata */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          {items.map((dest, idx) => {
            const name = (dest as any)[lang] ?? dest.en;
            return (
              <motion.div
                key={dest.key}
                custom={idx}
                variants={cardVariants}
                initial="hidden"
                whileInView="visible"
                exit="exit"
                viewport={{ once: false, amount: 0.2 }}
                className="relative overflow-hidden rounded-3xl cursor-pointer group"
                style={{ height: '420px' }}
              >
                <Image
                  src={dest.img}
                  alt={name}
                  fill
                  className="object-cover transition-transform duration-700 group-hover:scale-110"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 33vw, 25vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-6">
                  <div className="flex items-center gap-2 mb-1">
                    <MapPin className="w-3.5 h-3.5 text-white/70" />
                    <span className="text-white/70 text-xs uppercase tracking-widest">Bali, Indonesia</span>
                  </div>
                  <h3
                    className="text-white text-3xl font-bold"
                    style={{ fontFamily: 'Cormorant Garamond, serif' }}
                  >
                    {name}
                  </h3>
                </div>
                <div className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/20 backdrop-blur-sm border border-white/30 flex items-center justify-center text-white text-xs font-bold">
                  0{idx + 1}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}