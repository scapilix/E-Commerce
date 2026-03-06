import Header from '@/components/storefront/Header';
import CartDrawer from '@/components/storefront/CartDrawer';
import { Inter, Playfair_Display } from 'next/font/google';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const playfair = Playfair_Display({ subsets: ['latin'], variable: '--font-playfair' });

export default function StorefrontLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className={`${inter.variable} ${playfair.variable} font-sans selection:bg-rose-100 selection:text-black`}>
      <Header />
      <CartDrawer />
      {children}
    </div>
  );
}
