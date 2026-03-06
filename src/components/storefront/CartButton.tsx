"use client";

import { ShoppingCart } from 'lucide-react';
import { useCartStore } from '@/lib/cartStore';
import { useEffect, useState } from 'react';

export default function CartButton() {
  const { totalItems, setIsOpen } = useCartStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // Instead of setting state immediately, use requestAnimationFrame to delay setting mounted
    // which unblocks the initial render on the server/client mismatch.
    const frame = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <button 
      onClick={() => setIsOpen(true)}
      className="p-2 hover:bg-gray-100 rounded-full transition-colors relative"
    >
      <ShoppingCart className="h-5 w-5" />
      {mounted && totalItems > 0 && (
        <span className="absolute top-0 right-0 h-4 w-4 rounded-full bg-black text-[10px] font-bold text-white flex items-center justify-center">
          {totalItems}
        </span>
      )}
    </button>
  );
}
