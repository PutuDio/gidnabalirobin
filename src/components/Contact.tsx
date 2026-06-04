'use client';
import { useTranslation } from '../lib/i18n';
import { motion } from 'framer-motion';
import { MessageCircle, ArrowRight, Send } from 'lucide-react';

export default function Contact() {
  // ✅ telegramUsername & whatsappNumber dari common.json via i18n
  const { t, whatsappNumber, telegramUsername } = useTranslation('common');
  const waLink = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(t('contact.message'))}`;
  const tgLink = `https://t.me/${telegramUsername}?text=${encodeURIComponent(t('contact.message'))}`;

  return (
    <section id="contact" className="py-24 bg-gray-50">
      <div className="max-w-7xl mx-auto px-6">
        <motion.div
          className="relative bg-primary rounded-3xl overflow-hidden px-8 md:px-16 py-16 md:py-20"
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          viewport={{ once: false, amount: 0.3 }}
          transition={{ duration: 0.6 }}
        >
          {/* Decorative circles */}
          <div className="absolute top-0 right-0 w-96 h-96 rounded-full bg-white/5 translate-x-32 -translate-y-32 pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-64 h-64 rounded-full bg-white/5 -translate-x-16 translate-y-16 pointer-events-none" />

          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-10">
            {/* Left: text */}
            <div className="max-w-xl">
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-widest border border-white/25 text-white/70 mb-6">
                💬 Let's Talk
              </span>
              <h2
                className="text-4xl md:text-6xl font-bold text-white leading-tight mb-4"
                style={{ fontFamily: 'Cormorant Garamond, serif' }}
              >
                {t('contact.title')}
              </h2>
              <p className="text-white/70 text-base leading-relaxed">
                {t('contact.description')}
              </p>
            </div>

            {/* Right: CTA buttons */}
            <div className="flex flex-col gap-4 flex-shrink-0">
              {/* WhatsApp */}
              <motion.a
                href={waLink}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-3 px-7 py-4 bg-green-500 hover:bg-green-600 text-white font-bold rounded-full shadow-lg transition-all duration-300"
                whileHover={{ scale: 1.03, y: -2 }}
                whileTap={{ scale: 0.97 }}
              >
                <MessageCircle className="w-5 h-5" />
                {t('contact.whatsappButton')}
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </motion.a>

              {/* Telegram */}
              <motion.a
                href={tgLink}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-3 px-7 py-4 bg-white/15 hover:bg-white/25 text-white font-bold rounded-full border border-white/25 transition-all duration-300 backdrop-blur-sm"
                whileHover={{ scale: 1.03, y: -2 }}
                whileTap={{ scale: 0.97 }}
              >
                <Send className="w-5 h-5" />
                {t('contact.telegramButton')}
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </motion.a>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}