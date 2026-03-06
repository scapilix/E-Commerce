import Link from 'next/link';
import { User, Search, Menu } from 'lucide-react';
import CartButton from '@/components/storefront/CartButton';

export default function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-gray-100 bg-[#FAF9F6]/80 backdrop-blur-md">
      <div className="container mx-auto flex h-[72px] items-center justify-between px-6">
        <div className="flex items-center gap-10">
          <Link href="/" className="font-serif text-2xl tracking-widest text-black">
            A N T I G R A V I T Y
          </Link>
          <nav className="hidden lg:flex items-center gap-8 text-sm tracking-widest uppercase text-gray-500">
            <Link href="/products" className="hover:text-black transition-colors">Novidades</Link>
            <Link href="/products?category=Vestidos" className="hover:text-black transition-colors">Vestidos</Link>
            <Link href="/products?category=Acessórios" className="hover:text-black transition-colors">Acessórios</Link>
          </nav>
        </div>

        <div className="flex items-center gap-4">
          <button className="p-2 hover:bg-gray-100 rounded-full transition-colors">
            <Search className="h-5 w-5" />
          </button>
<CartButton />
          <Link href={`/account`} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
            <User className="h-5 w-5" />
          </Link>
          <button className="md:hidden p-2 hover:bg-gray-100 rounded-full transition-colors">
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </div>
    </header>
  );
}
