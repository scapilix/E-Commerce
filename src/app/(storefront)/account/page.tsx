import { createClient } from '@/lib/supabase-server';
import { redirect } from 'next/navigation';

export default async function AccountPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  // Obter o nome do perfil (se houver metadados)
  const fullName = user.user_metadata?.full_name || 'Usuário';

  return (
    <div>
      <h2 className="text-2xl font-black mb-6">Olá, {fullName}!</h2>
      
      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-gray-100 bg-gray-50 p-6">
          <h3 className="text-sm font-bold uppercase tracking-widest text-gray-400 mb-4">Informações Pessoais</h3>
          <div className="space-y-4">
            <div>
              <p className="text-xs font-bold text-gray-400">Nome</p>
              <p className="font-medium text-black">{fullName}</p>
            </div>
            <div>
              <p className="text-xs font-bold text-gray-400">E-mail</p>
              <p className="font-medium text-black">{user.email}</p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-gray-50 p-6">
          <h3 className="text-sm font-bold uppercase tracking-widest text-gray-400 mb-4">Seu Nível</h3>
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 rounded-full bg-black flex items-center justify-center text-white font-black text-xl">
              V1
            </div>
            <div>
              <p className="font-bold text-lg text-black">Membro Voyager</p>
              <p className="text-sm text-gray-500">Frete grátis liberado.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
