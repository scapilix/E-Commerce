"use client";

import { useCartStore } from '@/lib/cartStore';
import { Product } from '@/types';

// Omitted real images for now, relying on fallback or placeholder
export default function AddToCartButton({ product }: { product: Product }) {
  const addItem = useCartStore((state) => state.addItem);
  const setIsOpen = useCartStore((state) => state.setIsOpen);

  const handleAddToCart = () => {
    addItem({
      id: product.id,
      productId: product.id,
      name: product.name,
      price: product.price,
      quantity: 1,
      image: product.image_url || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=1000&auto=format&fit=crop'
    });
    setIsOpen(true);
  };

  return (
    <button 
      onClick={handleAddToCart}
      className="flex w-full items-center justify-center gap-3 bg-black px-8 py-5 text-sm font-medium tracking-widest uppercase text-white transition-all hover:bg-neutral-800 mb-10"
    >
      Adicionar à Sacola
    </button>
  );
}
