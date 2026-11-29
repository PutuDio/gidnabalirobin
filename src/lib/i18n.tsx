'use client';
import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import general from '../../public/locales/en/general.json';
import home from '../../public/locales/en/home.json';
import tours from '../../public/locales/en/tours.json';
import gallery from '../../public/locales/en/gallery.json';
import calendar from '../../public/locales/en/calendar.json';
import testimonials from '../../public/locales/en/testimonials.json';
import about from '../../public/locales/en/about.json';
import contact from '../../public/locales/en/contact.json';
import weather from '../../public/locales/en/weather.json';
import tourDetails from '../../public/locales/en/tour-details.json';

const data = { ...general, ...home, ...tours, ...gallery, ...calendar, ...testimonials, ...about, ...contact, ...weather, ...tourDetails };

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
  galleryImages:    typeof data.gallery.images;
  galleryVideos:    typeof data.gallery.videos;
  testimonialItems: typeof data.testimonials.items;
  tourDetails: typeof tourDetails.tourDetails;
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
      galleryImages:    data.gallery.images,
      galleryVideos:    data.gallery.videos,
      testimonialItems: data.testimonials.items,
      tourDetails: data.tourDetails,
      whatsappNumber: data.whatsappNumber,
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
    galleryImages:    context.galleryImages,
    galleryVideos:    context.galleryVideos,
    testimonialItems: context.testimonialItems,
    tourDetails: context.tourDetails,
    whatsappNumber: context.whatsappNumber,
    telegramUsername: context.telegramUsername,
    i18n: {
      language:       context.language,
      changeLanguage: (lang: Language) => context.setLanguage(lang),
    },
  };
};