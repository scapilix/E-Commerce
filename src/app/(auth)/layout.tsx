import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-white">
      {/* Left side - Dark premium branding */}
      <div className="hidden w-1/2 flex-col justify-between bg-black p-12 text-white lg:flex relative overflow-hidden">
        <div className="absolute inset-0 opacity-20">
            <div className="absolute top-0 -left-1/4 h-full w-full bg-gradient-to-br from-gray-500 to-transparent transform -skew-x-12" />
        </div>
        
        <div className="relative z-10">
          <Link href="/" className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-gray-400 hover:text-white transition-colors">
            <ArrowLeft className="h-4 w-4" />
            Voltar para Loja
          </Link>
        </div>

        <div className="relative z-10 max-w-lg">
          <h1 className="font-serif text-5xl tracking-widest sm:text-7xl">
            E S S E N T I A
          </h1>
          <p className="mt-6 text-xl text-neutral-400 leading-relaxed font-light">
            A forma definitiva de adquirir e gerenciar seus itens de luxo. A elegância em cada detalhe.
          </p>
        </div>

        <div className="relative z-10 flex gap-4 text-xs tracking-widest uppercase text-neutral-500">
          <span>&copy; {new Date().getFullYear()}</span>
          <span>Tecnologia Premium</span>
        </div>
      </div>

      {/* Right side - Auth forms */}
      <div className="flex w-full flex-col justify-center px-4 py-12 lg:w-1/2 lg:px-24">
        {/* Mobile back link */}
        <Link href="/" className="absolute top-8 left-4 flex items-center gap-2 text-sm font-bold text-gray-500 lg:hidden hover:text-black">
          <ArrowLeft className="h-4 w-4" />
          Voltar
        </Link>
        
        <div className="mx-auto w-full max-w-sm">
          {children}
        </div>
      </div>
    </div>
  );
}
