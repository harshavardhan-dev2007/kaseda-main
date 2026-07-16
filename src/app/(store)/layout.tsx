'use client';

import { ReactLenis } from 'lenis/react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import CartDrawer from '@/components/cart/CartDrawer';

export default function StoreLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ReactLenis root options={{ lerp: 0.1, duration: 1.2, smoothWheel: true }}>
      <Navbar />
      <main>{children}</main>
      <Footer />
      <CartDrawer />
    </ReactLenis>
  );
}
