"use client";

import Image from 'next/image';
import { Product } from '@/types';
import { useCartStore } from '@/lib/cartStore';
import Link from 'next/link';

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const addItem = useCartStore((state) => state.addItem);
  const setIsOpen = useCartStore((state) => state.setIsOpen);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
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
    <Link href={`/products/${product.id}`} className="group relative flex flex-col overflow-hidden bg-white rounded-md shadow-sm border border-gray-100 transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
      <div className="relative aspect-[3/4] overflow-hidden bg-neutral-100">
        {/* Fallback image if none provided */}
        <div className="absolute inset-0 flex items-center justify-center text-gray-400 font-medium">
          AG PREVIEW
        </div>
        <Image
          src={product.image_url || `https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=800&auto=format&fit=crop`}
          alt={product.name}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition-transform duration-500 group-hover:scale-110 opacity-90 group-hover:opacity-100"
        />
        <div className="absolute bottom-4 left-4 right-4 translate-y-8 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          <button 
            onClick={handleAddToCart}
            className="w-full rounded-xl bg-black py-3 text-sm font-bold text-white shadow-xl hover:bg-gray-900 active:scale-95 transition-all"
          >
             Adicionar ao Carrinho
          </button>
        </div>
      </div>
      
      <div className="flex flex-1 flex-col p-5">
        <div className="mb-3 text-xs tracking-widest text-neutral-400 uppercase font-light">
          {product.category}
        </div>
        <h3 className="mb-2 font-serif text-lg text-black line-clamp-2 leading-snug group-hover:text-neutral-600 transition-colors">
          {product.name}
        </h3>
        
        <div className="mt-auto pt-4 flex items-center justify-between border-t border-gray-50">
          <span className="font-medium text-black">
            {new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR' }).format(product.price)}
          </span>
          <div className="flex items-center gap-1 text-xs text-neutral-400 uppercase tracking-widest group-hover:text-black transition-colors">
            <span>Ver Detalhes</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
