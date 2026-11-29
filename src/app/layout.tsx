import "./globals.css";
import type { ReactNode } from "react";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { LanguageProvider } from "../lib/i18n";
import { CurrencyProvider } from "../lib/currency";

export const metadata = {
  metadataBase: new URL("https://www.gidnabalirobin.com"),
  title: "Гид на Бали Робин – Экскурсии на Бали на русском языке",
  description:
    "Индивидуальные туры по Бали с русскоговорящим гидом. Персональные маршруты, трансфер из аэропорта, аренда авто и поддержка 24/7.",
  icons: {
    icon: "/img/Logo.png",
    shortcut: "/img/Logo.png",
    apple: "/img/Logo.png",
  },
  openGraph: {
    title: "Гид на Бали Робин – Экскурсии на Бали",
    description:
      "Индивидуальные туры по Бали с русскоговорящим гидом. Персональные маршруты, трансфер из аэропорта, аренда авто и поддержка 24/7.",
    url: "https://www.gidnabalirobin.com",
    siteName: "Gidna Bali Robin",
    images: [
      {
        url: "/img/Profile.jpeg",
        width: 800,
        height: 600,
        alt: "Gidna Bali Robin",
      },
    ],
    locale: "ru_RU",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ru">
      <head />
      <body
        suppressHydrationWarning
        className="bg-surface text-foreground antialiased"
      >
        <LanguageProvider>
          <CurrencyProvider>{children}</CurrencyProvider>
        </LanguageProvider>
        <SpeedInsights />
      </body>
    </html>
  );
}
