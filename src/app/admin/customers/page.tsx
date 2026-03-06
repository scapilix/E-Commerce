import { createClient } from '@/lib/supabase-server';
import { Users, Mail, User, ShoppingCart, TrendingUp } from 'lucide-react';
import Link from 'next/link';

export default async function AdminCustomersPage() {
  const supabase = await createClient();

  // Since we don't have a dedicated `customers` table tied correctly yet, 
  // we will aggregate customers based on the existing `orders` table.
  const { data: orders, error } = await supabase
    .from('orders')
    .select('id, customer_email, amount_total, created_at, status');

  if (error) {
    console.error("Error fetching orders for customers:", error);
  }

  // Aggregate customers
  const customerMap = new Map();

  if (orders) {
    orders.forEach(order => {
      // Use email as unique identifier for "Guest" checkouts or simple OMS
      const email = order.customer_email || 'Cliente Anônimo';
      
      if (!customerMap.has(email)) {
        customerMap.set(email, {
          email,
          name: 'Sem Nome Adicionado',
          totalSpent: 0,
          orderCount: 0,
          lastOrder: order.created_at,
          status: 'Ativo'
        });
      }

      const customer = customerMap.get(email);
      customer.orderCount += 1;
      
      // Only count paid/shipped orders towards Lifetime Value (LTV)
      if (order.status !== 'cancelled') {
        customer.totalSpent += (order.amount_total / 100);
      }

      // Update last order date if this order is newer
      if (new Date(order.created_at) > new Date(customer.lastOrder)) {
        customer.lastOrder = order.created_at;
      }
    });
  }

  const customers = Array.from(customerMap.values())
    .sort((a, b) => b.totalSpent - a.totalSpent); // Sort by highest Lifetime Value

  const totalRevenue = customers.reduce((acc, c) => acc + c.totalSpent, 0);
  const averageTicket = customers.length > 0 ? totalRevenue / customers.reduce((acc, c) => acc + c.orderCount, 0) : 0;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">Clientes (CRM)</h1>
          <p className="mt-2 text-sm text-gray-500">Veja o histórico de quem comprou na sua loja.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-bold text-gray-500 uppercase tracking-widest">Base de Clientes</p>
            <div className={`p-2 rounded-xl bg-purple-50 text-purple-600`}>
              <Users className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <p className="text-3xl font-black text-black">{customers.length}</p>
            <span className="text-sm font-bold text-gray-400">Total únicos</span>
          </div>
        </div>
        
        <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-bold text-gray-500 uppercase tracking-widest">Ticket Médio (Geral)</p>
            <div className={`p-2 rounded-xl bg-green-50 text-green-600`}>
              <TrendingUp className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <p className="text-3xl font-black text-black">
              {new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR' }).format(averageTicket)}
            </p>
            <span className="text-sm font-bold text-gray-400">Por pedido</span>
          </div>
        </div>
        
        <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-bold text-gray-500 uppercase tracking-widest">Total LTV (Pago)</p>
            <div className={`p-2 rounded-xl bg-blue-50 text-blue-600`}>
              <ShoppingCart className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <p className="text-3xl font-black text-black">
              {new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR' }).format(totalRevenue)}
            </p>
            <span className="text-sm font-bold text-gray-400">Todo histórico</span>
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 text-sm text-left">
            <thead className="bg-gray-50 text-gray-500 uppercase font-black tracking-widest text-[10px]">
              <tr>
                <th scope="col" className="px-6 py-4">Cliente</th>
                <th scope="col" className="px-6 py-4">Pedidos Realizados</th>
                <th scope="col" className="px-6 py-4">Última Compra</th>
                <th scope="col" className="px-6 py-4 text-right">LTV (Gasto Total)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 bg-white">
              {customers.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-gray-500 font-medium">
                    Nenhum cliente registrado ainda. As informações aparecerão assim que a primeira venda for feita.
                  </td>
                </tr>
              ) : (
                customers.map((customer, index) => (
                  <tr key={customer.email} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-4">
                        <div className="h-10 w-10 flex-shrink-0 bg-neutral-100 rounded-full flex items-center justify-center text-neutral-500 font-bold border border-neutral-200">
                           {customer.name && customer.name !== 'Sem Nome Adicionado' ? customer.name.charAt(0).toUpperCase() : <User className="h-4 w-4" />}
                        </div>
                        <div>
                          <div className="font-bold text-gray-900">{customer.name}</div>
                          <div className="text-gray-500 text-xs flex items-center gap-1 mt-0.5">
                            <Mail className="h-3 w-3" />
                            {customer.email}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <ShoppingCart className="h-4 w-4 text-gray-300" />
                        <span className="font-bold text-gray-700">{customer.orderCount}</span>
                        <span className="text-gray-400 text-xs ml-1">pedido(s)</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-gray-500 text-sm">
                      {new Date(customer.lastOrder).toLocaleDateString('pt-PT', { 
                        day: '2-digit', month: 'short', year: 'numeric' 
                      })}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <div className="text-green-600 font-extrabold text-base">
                        {new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR' }).format(customer.totalSpent)}
                      </div>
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
