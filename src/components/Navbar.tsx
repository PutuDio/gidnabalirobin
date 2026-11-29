"use client";
import { useEffect, useState } from "react";
import { useTranslation } from "../lib/i18n";
import { Menu, X, Settings2, Check } from "lucide-react";
import { useCurrency } from "../lib/currency";
import Link from "next/link";
function scrollToTop() {
  window.scrollTo({ top: 0, behavior: "smooth" });
}

export default function Navbar() {
  const { i18n, t } = useTranslation("common");
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [preferencesOpen, setPreferencesOpen] = useState(false);
  const { currency, setCurrency } = useCurrency();
  const navLinks = [
    { href: "/", label: t("nav.home") },
    { href: "/tours", label: t("nav.tourPackages") },
    { href: "/testimonials", label: t("nav.testimonials") },
    { href: "/gallery", label: t("nav.gallery") },
    { href: "/calendar", label: t("nav.calendar") },
    { href: "/about", label: t("nav.about") },
    { href: "/contact", label: t("nav.contact") },
  ];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const selectLanguage = (language: "en" | "ru") => {
    i18n.changeLanguage(language);
    setPreferencesOpen(false);
  };
  const selectCurrency = (next: "USD" | "RUB") => {
    setCurrency(next);
    setPreferencesOpen(false);
  };

  return (
    <nav
      className="fixed top-0 w-full z-50 border-b backdrop-blur text-white"
      style={{
        backgroundColor: "#080616",
        borderColor: "rgba(255,255,255,0.2)",
      }}
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between px-6 py-4">
        {/* Brand — klik scroll ke atas (Hero) */}
        <button
          onClick={scrollToTop}
          className="flex items-center cursor-pointer"
          aria-label="Scroll to top"
        >
          <img
            src="/img/Full_Logo.png"
            alt="Gidna Bali Robin"
            className="h-15 w-40 object-contain"
          />
        </button>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="relative px-3 py-2 text-sm font-medium rounded-full transition-all duration-200 text-white hover:bg-white/10"
            >
              {link.label}
            </Link>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <button type="button" onClick={() => setPreferencesOpen(open => !open)} aria-expanded={preferencesOpen} aria-label={t("nav.preferences")} className="flex items-center gap-2 rounded-full border border-white/30 px-3 py-1.5 text-sm font-semibold text-white transition-all hover:bg-white/10">
              <Settings2 className="h-4 w-4" />
              <span className="hidden sm:inline">{t("nav.preferences")}</span>
            </button>
            {preferencesOpen && <div className="absolute right-0 top-12 z-50 w-64 rounded-2xl border border-white/15 bg-[#080616] p-4 shadow-2xl">
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-white/50">{t("nav.preferences")}</p>
              <div className="space-y-4">
                <div><p className="mb-2 text-xs text-white/60">{t("nav.language")}</p><div className="grid grid-cols-2 gap-2">{([['en', t('nav.english')], ['ru', t('nav.russian')]] as const).map(([value, label]) => <button key={value} type="button" onClick={() => selectLanguage(value)} className="flex items-center justify-between rounded-xl px-3 py-2 text-left text-sm text-white hover:bg-white/10"><span>{label}</span>{i18n.language === value && <Check className="h-4 w-4 text-primary" />}</button>)}</div></div>
                <div><p className="mb-2 text-xs text-white/60">{t("nav.currency")}</p><div className="grid grid-cols-2 gap-2">{([['USD', t('nav.usd')], ['RUB', t('nav.rub')]] as const).map(([value, label]) => <button key={value} type="button" onClick={() => selectCurrency(value)} className="flex items-center justify-between rounded-xl px-3 py-2 text-left text-sm text-white hover:bg-white/10"><span>{label}</span>{currency === value && <Check className="h-4 w-4 text-primary" />}</button>)}</div></div>
              </div>
            </div>}
          </div>
          <Link
            href="/tours"
            className="hidden md:inline-flex items-center px-5 py-2 text-sm font-semibold rounded-full bg-primary text-gray-900 hover:bg-primary-hover transition-colors"
          >
            {t("nav.bookTour")}
          </Link>

          {/* Mobile hamburger */}
          <button
            aria-label="Open menu"
            className="md:hidden p-2 rounded-lg transition-colors text-white hover:bg-white/10"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="md:hidden bg-[#010736] border-t border-white/20 px-6 py-5 flex flex-col gap-1">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className="py-3 px-4 rounded-full font-medium text-white hover:bg-white/10"
            >
              {link.label}
            </Link>
          ))}
        </div>
      )}
    </nav>
  );
}
