import { supabase } from '@/lib/supabase';
import { Eye, Download } from 'lucide-react';
import Link from 'next/link';

export default async function AdminOrdersPage() {
  const { data: orders } = await supabase
    .from('orders')
    .select('*')
    .order('created_at', { ascending: false });

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">Pedidos</h1>
          <p className="mt-2 text-sm text-gray-500">Acompanhe as vendas e status de processamento.</p>
        </div>
        <a 
          href="/api/admin/export-orders"
          className="flex items-center justify-center gap-2 rounded-xl bg-black px-4 py-2 text-sm font-bold text-white transition-all hover:bg-gray-900 active:scale-95"
          target="_blank"
          rel="noopener noreferrer"
        >
          <Download className="h-4 w-4" />
          Exportar CSV
        </a>
      </div>

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 text-sm text-left">
            <thead className="bg-gray-50 text-gray-500 uppercase font-black tracking-widest text-[10px]">
              <tr>
                <th scope="col" className="px-6 py-4">ID Pedido / Data</th>
                <th scope="col" className="px-6 py-4">Cliente (E-mail)</th>
                <th scope="col" className="px-6 py-4">Status</th>
                <th scope="col" className="px-6 py-4">Total</th>
                <th scope="col" className="px-6 py-4 text-center">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 bg-white">
              {!orders || orders.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-gray-500">
                    Nenhum pedido registrado no banco de dados.
                  </td>
                </tr>
              ) : (
                orders.map((order) => (
                  <tr key={order.stripe_session_id || order.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="font-bold text-gray-900">#{order.id?.toString().padStart(5, '0')}</div>
                      <div className="text-gray-500 text-xs">{new Date(order.created_at).toLocaleString('pt-BR')}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-gray-900 font-medium">{order.customer_email || 'N/A'}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="inline-block rounded-full bg-green-50 px-3 py-1 text-xs font-bold text-green-600 uppercase tracking-widest">
                        {order.status === 'paid' ? 'Pago' : order.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap font-bold text-black">
                      {new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR' }).format(order.amount_total / 100)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center text-gray-400">
                      <Link href={`/admin/orders/${order.id}`} className="p-2 hover:bg-gray-100 rounded-md hover:text-black transition-colors" title="Ver Detalhes">
                        <Eye className="h-4 w-4" />
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
