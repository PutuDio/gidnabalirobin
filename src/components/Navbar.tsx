'use client';
import { useEffect, useState } from 'react';
import { useTranslation } from '../lib/i18n';
import { Menu, X, Globe } from 'lucide-react';
import { useCurrency } from '../lib/currency';

// ── Helper: smooth scroll ke section atau ke atas ──
function scrollToSection(id: string) {
  const el = document.getElementById(id);
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

export default function Navbar() {
  const { i18n, t } = useTranslation('common');
  const [scrolled, setScrolled]      = useState(false);
  const [menuOpen, setMenuOpen]      = useState(false);
  const [activeId, setActiveId]      = useState<string>('');
  const { currency, toggleCurrency } = useCurrency();

  const navLinks = [
    { id: 'destinations',  label: t('nav.destinations') },
    { id: 'tour-packages', label: t('nav.tourPackages') },
    { id: 'gallery',       label: t('nav.gallery') },
    { id: 'testimonials',  label: t('nav.testimonials') },
    { id: 'about',         label: t('nav.about') },
    { id: 'contact',       label: t('nav.contact') },
  ];

  useEffect(() => {
    // Scroll → navbar background + reset active saat di Hero
    const onScroll = () => {
      setScrolled(window.scrollY > 60);
      const firstSection = document.getElementById('destinations');
      if (firstSection && window.scrollY + window.innerHeight * 0.15 < firstSection.offsetTop) {
        setActiveId('');
      }
    };
    window.addEventListener('scroll', onScroll);

    // IntersectionObserver → deteksi section aktif
    const sectionIds = navLinks.map(l => l.id);
    const observers: IntersectionObserver[] = [];
    const ratioMap: Record<string, number> = {};

    sectionIds.forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;

      const obs = new IntersectionObserver(
        ([entry]) => {
          ratioMap[id] = entry.intersectionRatio;
          const mostVisible = Object.entries(ratioMap).sort((a, b) => b[1] - a[1])[0];
          const firstSection = document.getElementById('destinations');
          const pastHero = firstSection
            ? window.scrollY + window.innerHeight * 0.15 >= firstSection.offsetTop
            : true;
          if (mostVisible && mostVisible[1] > 0 && pastHero) {
            setActiveId(mostVisible[0]);
          }
        },
        {
          threshold: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0],
          rootMargin: '-15% 0px -15% 0px',
        }
      );

      obs.observe(el);
      observers.push(obs);
    });

    return () => {
      window.removeEventListener('scroll', onScroll);
      observers.forEach(obs => obs.disconnect());
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggleLang = () => {
    const next = i18n.language === 'en' ? 'ru' : 'en';
    i18n.changeLanguage(next);
  };

  return (
    <nav
      className={`fixed top-0 w-full z-50 transition-all duration-500 ${
        scrolled
          ? 'bg-white shadow-sm border-b border-gray-100'
          : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between px-6 py-4">

        {/* Brand — klik scroll ke atas (Hero) */}
        <button
          onClick={scrollToTop}
          className="flex items-center gap-2 group cursor-pointer"
          aria-label="Scroll to top"
        >
          <div className={`p-1.5 rounded-lg transition-colors ${scrolled ? 'bg-primary/10' : 'bg-white/20'}`}>
            <img
              src="https://res.cloudinary.com/dbp4k7mal/image/upload/q_auto/f_auto/v1780497221/travel-agency_s6rpbk.png"
              alt="Logo"
              className="w-5 h-5 object-contain"
            />
          </div>
          <span
            className={`font-bold text-lg tracking-tight transition-colors ${scrolled ? 'text-gray-900' : 'text-white'}`}
            style={{ fontFamily: 'Outfit, sans-serif' }}
          >
            {t('brand')}
          </span>
        </button>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => {
            const isActive = activeId === link.id;
            return (
              <button
                key={link.id}
                onClick={() => scrollToSection(link.id)}
                className={`
                  relative px-3 py-1.5 text-sm font-medium rounded-lg
                  transition-all duration-200 cursor-pointer
                  ${isActive
                    ? scrolled
                      ? 'text-primary bg-primary/8 font-semibold'
                      : 'text-white bg-white/20 font-semibold'
                    : scrolled
                      ? 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                      : 'text-white/80 hover:text-white hover:bg-white/15'
                  }
                `}
              >
                {link.label}

                {/* Indikator garis bawah aktif */}
                {isActive && (
                  <span
                    className={`
                      absolute bottom-0 left-3 right-3 h-0.5 rounded-full
                      transition-all duration-300
                      ${scrolled ? 'bg-primary' : 'bg-white'}
                    `}
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Controls */}
        <div className="flex items-center gap-2">
          {/* Language toggle */}
          <button
            onClick={toggleLang}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-sm font-semibold rounded-full border transition-all ${
              scrolled
                ? 'border-gray-200 text-gray-700 hover:border-gray-400 bg-white'
                : 'border-white/40 text-white hover:bg-white/15'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            {i18n.language.toUpperCase()}
          </button>

          {/* Currency toggle */}
          <button
            onClick={toggleCurrency}
            className={`px-3 py-1.5 text-sm font-semibold rounded-full border transition-all ${
              scrolled
                ? 'border-gray-200 text-gray-700 hover:border-gray-400 bg-white'
                : 'border-white/40 text-white hover:bg-white/15'
            }`}
          >
            {currency}
          </button>

          {/* Book Tour CTA */}
          <button
            onClick={() => scrollToSection('tour-packages')}
            className="hidden md:inline-flex items-center px-5 py-2 text-sm font-semibold rounded-full bg-primary text-white hover:bg-primary/90 transition-all shadow-sm cursor-pointer"
          >
            {t('nav.bookTour')}
          </button>

          {/* Mobile hamburger */}
          <button
            className={`md:hidden p-2 rounded-lg transition-colors ${scrolled ? 'text-gray-800 hover:bg-gray-100' : 'text-white hover:bg-white/15'}`}
            onClick={() => setMenuOpen(o => !o)}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 px-6 py-5 flex flex-col gap-1">
          {navLinks.map((link) => {
            const isActive = activeId === link.id;
            return (
              <button
                key={link.id}
                onClick={() => { scrollToSection(link.id); setMenuOpen(false); }}
                className={`
                  flex items-center justify-between py-2.5 px-3 rounded-lg font-medium
                  transition-colors text-left w-full cursor-pointer
                  ${isActive
                    ? 'bg-primary/8 text-primary font-semibold'
                    : 'text-gray-700 hover:bg-gray-50 hover:text-primary'
                  }
                `}
              >
                {link.label}
                {/* Dot indikator mobile */}
                {isActive && (
                  <span className="w-2 h-2 rounded-full bg-primary flex-shrink-0" />
                )}
              </button>
            );
          })}
          <button
            onClick={() => { scrollToSection('tour-packages'); setMenuOpen(false); }}
            className="mt-3 text-center py-3 bg-primary text-white rounded-full font-semibold cursor-pointer"
          >
            {t('nav.bookTour')}
          </button>
        </div>
      )}
    </nav>
  );
}