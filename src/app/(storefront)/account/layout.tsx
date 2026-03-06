import Link from 'next/link';
import { Package, User as UserIcon, LogOut } from 'lucide-react';
import { createClient } from '@/lib/supabase-server';
import { redirect } from 'next/navigation';

export default async function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  return (
    <div className="bg-gray-50 min-h-screen pt-8 pb-24">
      <div className="container mx-auto px-4">
        <div className="mb-10">
          <h1 className="text-4xl font-black text-black">Minha Conta</h1>
          <p className="text-gray-500 mt-2">Gerencie seus pedidos e informações pessoais.</p>
        </div>

        <div className="flex flex-col gap-8 lg:flex-row">
          {/* Sidebar */}
          <aside className="w-full lg:w-64 flex-shrink-0">
            <nav className="flex flex-col space-y-2">
              <Link 
                href="/account"
                className="flex items-center gap-3 rounded-xl bg-white px-4 py-3 font-bold text-black shadow-sm transition-all hover:bg-gray-50 hover:shadow-md"
              >
                <UserIcon className="h-5 w-5" />
                Resumo da Conta
              </Link>
              <Link 
                href="/account/orders"
                className="flex items-center gap-3 rounded-xl bg-white px-4 py-3 font-bold text-gray-500 transition-all hover:bg-gray-50 hover:text-black"
              >
                <Package className="h-5 w-5" />
                Meus Pedidos
              </Link>
              <form action="/api/auth/signout" method="post">
                <button 
                  type="submit"
                  className="w-full flex items-center gap-3 rounded-xl px-4 py-3 font-bold text-red-500 transition-all hover:bg-red-50 mt-4"
                >
                  <LogOut className="h-5 w-5" />
                  Sair da Conta
                </button>
              </form>
            </nav>
          </aside>

          {/* Main Content */}
          <main className="flex-1">
            <div className="rounded-3xl bg-white p-8 shadow-sm border border-gray-100 min-h-[500px]">
              {children}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
