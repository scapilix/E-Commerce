import { createClient } from '@/lib/supabase-server';
import { redirect } from 'next/navigation';
import Sidebar from '@/components/admin/Sidebar';
import '../globals.css';
import { Inter } from 'next/font/google';

const inter = Inter({ subsets: ['latin'] });

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  // Check for admin role
  // Em produção, isso deve ser validado via JWT claims ou metadata segura
  const isAdmin = user.user_metadata?.role === 'admin' || user.email === 'admin@antigravity.com';

  if (!isAdmin) {
    redirect('/'); // Usuário comum tentando acessar admin
  }

  return (
    <div className={inter.className}>
      <div className="flex bg-gray-50 min-h-screen">
        <Sidebar />
        <div className="flex-1 flex flex-col lg:pl-64">
          <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-x-4 border-b border-gray-200 bg-white px-4 shadow-sm sm:gap-x-6 sm:px-6 lg:px-8">
            <div className="flex flex-1 justify-end font-medium text-sm">
              Logado como: <span className="font-bold ml-1">{user.email}</span>
            </div>
          </header>
          <main className="flex-1 px-4 py-8 sm:px-6 lg:px-8">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
