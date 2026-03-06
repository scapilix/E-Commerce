import { createClient } from '@/lib/supabase-server';
import { redirect } from 'next/navigation';
import { PackageOpen } from 'lucide-react';

export default async function OrdersPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  // Buscar pedidos pelo email do usuário (baseado no checkout atual)
  const { data: orders } = await supabase
    .from('orders')
    .select('*')
    .eq('customer_email', user.email)
    .order('created_at', { ascending: false });

  return (
    <div>
      <h2 className="text-2xl font-black mb-6">Meus Pedidos</h2>

      {!orders || orders.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-center text-gray-500">
          <PackageOpen className="h-16 w-16 mb-4 text-gray-200" />
          <h3 className="text-lg font-bold text-black">Nenhum pedido encontrado.</h3>
          <p className="mt-2">Você ainda não realizou nenhuma compra na Antigravity.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => (
            <div key={order.stripe_session_id} className="rounded-2xl border border-gray-100 p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all hover:shadow-md">
              <div>
                <span className="inline-block rounded-full bg-green-50 px-3 py-1 text-xs font-bold text-green-600 mb-3 uppercase tracking-widest">
                  {order.status === 'paid' ? 'Pagamento Confirmado' : order.status}
                </span>
                <p className="font-bold text-black text-lg">
                  Pedido #{order.id?.toString().padStart(5, '0')}
                </p>
                <p className="text-sm text-gray-500 mt-1">
                  Feito em {new Date(order.created_at).toLocaleDateString('pt-BR')}
                </p>
              </div>

              <div className="flex flex-col md:items-end">
                <p className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-1">Total</p>
                <p className="text-xl font-black text-black">
                  {new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR' }).format(order.amount_total / 100)}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
