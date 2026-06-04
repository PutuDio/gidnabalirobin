'use client';
import { useTranslation } from '../lib/i18n';
import { Instagram, Facebook, Compass } from 'lucide-react';


export default function Footer() {
  const { t } = useTranslation('common');

  return (
    <footer className="bg-gray-950 text-white">
      <div className="max-w-7xl mx-auto px-6 pt-16 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 mb-12">

          {/* Brand */}
          <div className="md:col-span-5 flex flex-col gap-5">
            <div className="flex items-center gap-3">
              <div className="p-2">
                {/* Mengganti <Compass /> dengan tag <img> */}
                <img 
                  src="https://res.cloudinary.com/dbp4k7mal/image/upload/q_auto/f_auto/v1780497221/travel-agency_s6rpbk.png" 
                  alt="Logo" 
                  className="w-5 h-5 object-contain" 
                />
              </div>
              <span className="font-bold text-xl tracking-tight" style={{ fontFamily: 'Outfit, sans-serif' }}>
                {t('brand')}
              </span>
            </div>
            <p className="text-gray-400 text-sm leading-relaxed max-w-sm">
              {t('footer.description')}
            </p>
          </div>


          {/* Follow Us — Instagram + Facebook */}
          <div className="md:col-span-3">
            <h5 className="text-white/50 text-xs uppercase tracking-widest font-semibold mb-5">
              {t('footer.social')}
            </h5>
            <p className="text-gray-500 text-xs leading-relaxed mb-4">
              {t('footer.socialDesc')}
            </p>
            <div className="flex gap-3">
              <a
                href="https://www.instagram.com/gid_na_bali_robin/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="w-10 h-10 rounded-xl bg-white/8 hover:bg-gradient-to-br hover:from-pink-500 hover:to-orange-400 border border-white/10 flex items-center justify-center transition-all duration-300"
              >
                <Instagram size={17} />
              </a>
              <a
                href="https://web.facebook.com/jan.robin.904"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="w-10 h-10 rounded-xl bg-white/8 hover:bg-blue-600 border border-white/10 flex items-center justify-center transition-all duration-300"
              >
                <Facebook size={17} />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-white/8 pt-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-gray-500 text-xs">
            © {new Date().getFullYear()} {t('brand')}. {t('footer.allRights')}
          </p>
        </div>
      </div>
    </footer>
  );
}