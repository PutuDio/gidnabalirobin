'use client';
import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import data from '../../public/locales/en/common.json';

type Language = 'en' | 'ru';

// ─── Helper: ambil nilai { en, ru } sesuai bahasa aktif ─────────────────────
function pick(value: any, lang: Language): string {
  if (value && typeof value === 'object' && ('en' in value || 'ru' in value)) {
    return value[lang] ?? value['en'] ?? '';
  }
  if (typeof value === 'string') return value;
  return '';
}

// ─── Helper: traverse dot-notation key ──────────────────────────────────────
function getByPath(obj: any, path: string): any {
  return path.split('.').reduce((acc, key) => {
    if (acc && typeof acc === 'object' && key in acc) return acc[key];
    return undefined;
  }, obj);
}

// ─── Context ─────────────────────────────────────────────────────────────────
interface LanguageContextProps {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string, replacements?: Record<string, string>) => string;
  getHighlights: (tourId: string) => string[];
  tourItems:        typeof data.tourPackages.items;
  destinationItems: typeof data.destinations.items;
  // ✅ Tambahan baru
  galleryImages:    typeof data.gallery.images;
  galleryVideos:    typeof data.gallery.videos;
  testimonialItems: typeof data.testimonials.items;
  whatsappNumber:   string;
  telegramUsername: string;
}

const LanguageContext = createContext<LanguageContextProps | undefined>(undefined);

// ─── Provider ────────────────────────────────────────────────────────────────
export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const [language, setLanguageState] = useState<Language>('ru');

  useEffect(() => {
    const saved = localStorage.getItem('pref-lang') as Language;
    if (saved === 'en' || saved === 'ru') setLanguageState(saved);
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('pref-lang', lang);
  };

  const t = (key: string, replacements?: Record<string, string>): string => {
    const raw = getByPath(data, key);
    let text = pick(raw, language);
    if (!text) return key;
    if (replacements) {
      Object.entries(replacements).forEach(([k, val]) => {
        text = text.replace(new RegExp(`{{\\s*${k}\\s*}}`, 'g'), val);
      });
    }
    return text;
  };

  const getHighlights = (tourId: string): string[] => {
    const tour = data.tourPackages.items.find(item => item.id === tourId);
    if (!tour) return [];
    return (tour.highlights as any)[language] ?? (tour.highlights as any)['en'] ?? [];
  };

  return (
    <LanguageContext.Provider value={{
      language,
      setLanguage,
      t,
      getHighlights,
      tourItems:        data.tourPackages.items,
      destinationItems: data.destinations.items,
      galleryImages:    data.gallery.images,
      galleryVideos:    data.gallery.videos,
      testimonialItems: data.testimonials.items,
      whatsappNumber:   data.whatsappNumber,
      telegramUsername: data.telegramUsername,
    }}>
      {children}
    </LanguageContext.Provider>
  );
};

// ─── Hook ─────────────────────────────────────────────────────────────────────
export const useTranslation = (ns?: string) => {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useTranslation must be used within a LanguageProvider');
  return {
    t:                context.t,
    getHighlights:    context.getHighlights,
    tourItems:        context.tourItems,
    destinationItems: context.destinationItems,
    galleryImages:    context.galleryImages,
    galleryVideos:    context.galleryVideos,
    testimonialItems: context.testimonialItems,
    whatsappNumber:   context.whatsappNumber,
    telegramUsername: context.telegramUsername,
    i18n: {
      language:       context.language,
      changeLanguage: (lang: Language) => context.setLanguage(lang),
    },
  };
};