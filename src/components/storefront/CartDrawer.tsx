"use client";

import { useCartStore } from '@/lib/cartStore';
import { ShoppingBag, X, Minus, Plus, Trash2 } from 'lucide-react';
import Image from 'next/image';
import { useEffect, useState } from 'react';

export default function CartDrawer() {
  const { items, isOpen, setIsOpen, updateQuantity, removeItem } = useCartStore();
  const [isMounted, setIsMounted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Zustand persistent getters might fail relying on parse/stringify, so we calculate total here:
  const localTotalPrice = items.reduce((total, item) => total + item.price * item.quantity, 0);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const handleCheckout = async () => {
    try {
      setIsLoading(true);

      // Fetch user session to get email
      const { createClient } = await import('@/lib/supabase-browser');
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();

      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: items.map(item => ({
            name: item.name,
            price: item.price,
            quantity: item.quantity,
            sku: 'SKU-' + item.productId, // Fallback sku
            variant_id: item.id // using cart item ID which combines product+variant
          })),
          customerEmail: user?.email || 'cliente@teste.com'
        })
      });

      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.error || 'Failed to create checkout session');
      }

      if (data.url) {
        window.location.href = data.url;
      }
    } catch (err: unknown) {
      console.error(err);
      const errorMessage = err instanceof Error ? err.message : 'Erro ao iniciar checkout. Tente novamente.';
      alert(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isMounted) return null;

  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm transition-opacity"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Drawer */}
      <div 
        className={`fixed inset-y-0 right-0 z-50 w-full max-w-md transform bg-white shadow-2xl transition-transform duration-500 ease-in-out sm:w-[400px] flex flex-col ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}
      >
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <h2 className="text-lg font-serif tracking-widest uppercase text-black">Sua Sacola</h2>
          </div>
          <button 
            onClick={() => setIsOpen(false)}
            className="p-2 text-gray-400 hover:text-black transition-colors"
          >
            <X className="h-5 w-5 stroke-[1.5]" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center space-y-4 text-gray-500">
              <ShoppingBag className="h-16 w-16 text-gray-200" />
              <p className="text-lg font-medium">Seu carrinho está vazio</p>
              <button 
                onClick={() => setIsOpen(false)}
                className="mt-4 font-bold text-black border-b border-black pb-1 hover:text-gray-600 transition-colors"
              >
                Continuar comprando
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {items.map((item) => (
                <div key={item.id} className="flex gap-4">
                  <div className="relative h-24 w-20 flex-shrink-0 overflow-hidden bg-neutral-100">
                    {item.image ? (
                      <Image src={item.image} alt={item.name} fill className="object-cover" />
                    ) : (
                      <div className="flex h-full items-center justify-center text-xs font-bold text-gray-400">AG</div>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col justify-between">
                    <div>
                      <div className="flex justify-between">
                        <h3 className="font-bold text-black line-clamp-1">{item.name}</h3>
                        <button onClick={() => removeItem(item.id)} className="text-gray-400 hover:text-red-500 transition-colors ml-2">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      {(item.size || item.color) && (
                        <p className="text-xs text-gray-500 mt-1">
                          {item.size && `Tam: ${item.size}`} {item.size && item.color && '|'} {item.color && `Cor: ${item.color}`}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-center rounded-lg border border-gray-200 overflow-hidden">
                        <button 
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="px-2 py-1 hover:bg-gray-100 transition-colors"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-8 text-center text-sm font-bold">{item.quantity}</span>
                        <button 
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="px-2 py-1 hover:bg-gray-100 transition-colors"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <span className="font-bold">
                        {new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR' }).format(item.price)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t p-6 bg-gray-50">
            <div className="flex justify-between items-center mb-6 text-lg font-bold text-black">
              <span>Subtotal</span>
              <span>{new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR' }).format(localTotalPrice)}</span>
            </div>
            <button 
              onClick={handleCheckout}
              disabled={isLoading}
              className="w-full bg-black py-5 text-sm font-medium tracking-widest uppercase text-white transition-all hover:bg-neutral-800 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Aguarde...' : 'Finalizar Compra'}
            </button>
          </div>
        )}
      </div>
    </>
  );
}
