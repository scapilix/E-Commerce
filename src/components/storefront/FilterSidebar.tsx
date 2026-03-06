"use client";

import { useSearchParams, useRouter } from 'next/navigation';
import { SlidersHorizontal, X } from 'lucide-react';
import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase-browser';

export default function FilterSidebar() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const supabase = createClient();
  const [isOpen, setIsOpen] = useState(false);
  const [categories, setCategories] = useState<string[]>([]);
  
  const currentCategory = searchParams.get('category');
  const currentMaxPrice = searchParams.get('maxPrice');
  
  const [maxPrice, setMaxPrice] = useState(currentMaxPrice ? Number(currentMaxPrice) : 5000);

  useEffect(() => {
    async function fetchCategories() {
      // Get unique categories that actually have products
      const { data, error } = await supabase
        .from('products')
        .select('category');
      
      if (!error && data) {
        const uniqueCategories = Array.from(new Set(data.map(item => item.category).filter(Boolean)));
        setCategories(uniqueCategories.sort());
      }
    }
    fetchCategories();
  }, [supabase]);

  const setFilters = (category: string | null, price: number | null) => {
    const params = new URLSearchParams(searchParams.toString());
    if (category) {
      params.set('category', category);
    } else if (category === null && currentCategory) {
      params.delete('category');
    }

    if (price && price < 5000) {
      params.set('maxPrice', price.toString());
    } else {
      params.delete('maxPrice');
    }

    router.push(`/products?${params.toString()}`);
  };

  const handlePriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = Number(e.target.value);
    setMaxPrice(val);
  };

  const applyPriceFilter = () => {
    setFilters(currentCategory, maxPrice);
  };

  return (
    <>
      <button 
        onClick={() => setIsOpen(true)}
        className="lg:hidden flex items-center gap-2 rounded-xl border bg-white px-4 py-2 text-sm font-bold shadow-sm"
      >
        <SlidersHorizontal className="h-4 w-4" />
        Filtros
      </button>

      {/* Mobile Drawer Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-[60] bg-black/50 backdrop-blur-sm lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      <aside className={`
        fixed inset-y-0 left-0 z-[70] w-80 transform bg-white p-8 transition-transform duration-300 lg:static lg:block lg:w-64 lg:p-0 lg:bg-transparent
        ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <div className="flex items-center justify-between mb-8 lg:hidden">
          <h2 className="text-xl font-bold">Filtros</h2>
          <button onClick={() => setIsOpen(false)}><X className="h-6 w-6" /></button>
        </div>

        <div className="space-y-10">
          <div>
            <h3 className="mb-4 text-xs font-black uppercase tracking-widest text-gray-400">Categorias</h3>
            <div className="space-y-2">
              <button
                onClick={() => setFilters(null, maxPrice)}
                className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors ${!currentCategory ? 'bg-black text-white' : 'text-gray-500 hover:bg-gray-100 hover:text-black'}`}
              >
                Todos os Produtos
              </button>
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setFilters(cat, maxPrice)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors ${currentCategory === cat ? 'bg-black text-white' : 'text-gray-500 hover:bg-gray-100 hover:text-black'}`}
                >
                  {cat}
                </button>
              ))}
              {categories.length === 0 && (
                <p className="px-3 text-xs text-gray-400 italic">Carregando...</p>
              )}
            </div>
          </div>

          <div>
            <h3 className="mb-4 text-xs font-black uppercase tracking-widest text-gray-400">Preço</h3>
            <div className="space-y-4">
              <input 
                type="range" 
                min="0" 
                max="5000" 
                step="50"
                value={maxPrice}
                onChange={handlePriceChange}
                onMouseUp={applyPriceFilter}
                onTouchEnd={applyPriceFilter}
                className="w-full accent-black" 
              />
              <div className="flex items-center justify-between text-xs font-bold text-gray-500">
                <span>0€</span>
                <span>{maxPrice >= 5000 ? '5.000€+' : `${maxPrice}€`}</span>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
