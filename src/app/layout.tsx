import './globals.css';
import type { ReactNode } from 'react';
import { SpeedInsights } from '@vercel/speed-insights/next';

export const metadata = {
  metadataBase: new URL('https://balirustour.com'),
  title: 'Гид на Бали Робин – Экскурсии на Бали на русском языке',
  description:
    'Индивидуальные туры по Бали с русскоговорящим гидом. Персональные маршруты, трансфер из аэропорта, аренда авто и поддержка 24/7.',
  icons: {
    icon: 'https://res.cloudinary.com/dbp4k7mal/image/upload/q_auto/f_auto/v1780497221/travel-agency_s6rpbk.png',
    shortcut: 'https://res.cloudinary.com/dbp4k7mal/image/upload/q_auto/f_auto/v1780497221/travel-agency_s6rpbk.png',
    apple: 'https://res.cloudinary.com/dbp4k7mal/image/upload/q_auto/f_auto/v1780497221/travel-agency_s6rpbk.png',
  },
  openGraph: {
    title: 'Гид на Бали Робин – Экскурсии на Бали',
    description:
      'Индивидуальные туры по Бали с русскоговорящим гидом. Персональные маршруты, трансфер из аэропорта, аренда авто и поддержка 24/7.',
    url: 'https://balirustour.com',
    siteName: 'Gidna Bali Robin',
    images: [
      {
        url: '/img/Profile.jpeg',
        width: 800,
        height: 600,
        alt: 'Gidna Bali Robin',
      },
    ],
    locale: 'ru_RU',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ru">
      <head />
      <body className="bg-white text-gray-900 antialiased" suppressHydrationWarning>
        {children}
        <SpeedInsights />
      </body>
    </html>
  );
}