import Link from 'next/link';
import { ShoppingBag, CheckCircle } from 'lucide-react';

export default function CheckoutSuccessPage() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center p-4 text-center">
      <div className="mb-8 flex h-24 w-24 items-center justify-center rounded-full bg-green-50 text-green-500">
        <CheckCircle className="h-12 w-12" />
      </div>
      <h1 className="mb-4 text-4xl font-black text-black sm:text-5xl">
        Pedido Confirmado!
      </h1>
      <p className="mb-8 max-w-md text-lg text-gray-500">
        Agradecemos sua compra na Antigravity. Você receberá um e-mail com os detalhes do seu pedido em breve.
      </p>
      <Link 
        href="/products" 
        className="flex items-center gap-2 rounded-2xl bg-black px-8 py-4 font-bold text-white shadow-xl transition-all hover:-translate-y-1 hover:bg-gray-900"
      >
        <ShoppingBag className="h-5 w-5" />
        Continuar Comprando
      </Link>
    </div>
  );
}
