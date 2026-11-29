'use client';
import type { ReactNode } from 'react';
import Navbar from './Navbar';
import Footer from './Footer';
export default function PageShell({ children, home = false }: { children: ReactNode; home?: boolean }) {
  return (
    <>
      <Navbar />
      <main className={`min-h-screen ${home ? '' : 'pt-[73px]'}`}>{children}</main>
      <Footer />
    </>
  );
}
