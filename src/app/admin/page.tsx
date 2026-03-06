import { DollarSign, Package, ShoppingBag, Users, TrendingUp, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { createClient } from '@/lib/supabase-server';
import Link from 'next/link';

export default async function AdminDashboard() {
  const supabase = await createClient();
  
  // Real DB Queries
  const { count: productCount } = await supabase.from('products').select('*', { count: 'exact', head: true });
  const { count: orderCount } = await supabase.from('orders').select('*', { count: 'exact', head: true });
  
  // Fetch orders with total
  const { data: orders } = await supabase
    .from('orders')
    .select('id, created_at, amount_total, status, customer_id')
    .order('created_at', { ascending: false });

  const totalRevenue = orders?.reduce((acc, order) => acc + (order.amount_total / 100), 0) || 0;

  // We need to estimate profit if we don't have a rigid order-to-cost linkage yet.
  // For now, we'll fetch products and get an average margin, or just display total catalog cost vs value.
  const { data: products } = await supabase.from('products').select('price, cost_price, stock');
  
  let catalogTotalValue = 0;
  let catalogTotalCost = 0;
  
  if (products) {
    products.forEach(p => {
      // Assuming stock is 1 if undefined for the sake of potential value calculation
      const stock = (p as any).stock || 1; 
      catalogTotalValue += (p.price || 0) * stock;
      catalogTotalCost += (p.cost_price || 0) * stock;
    });
  }

  const catalogPotentialProfit = catalogTotalValue - catalogTotalCost;

  const metrics = [
    { title: 'Receita Total', value: new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR' }).format(totalRevenue), icon: DollarSign, trend: 'Vitalício', color: 'text-green-600' },
    { title: 'Pedidos Salvos', value: String(orderCount || 0), icon: ShoppingBag, trend: 'Ativos', color: 'text-blue-600' },
    { title: 'Produtos em Estoque', value: String(productCount || 0), icon: Package, trend: 'Catálogo', color: 'text-black' },
    { title: 'Clientes', value: 'CRM', icon: Users, trend: 'Base', color: 'text-purple-600', link: '/admin/customers' },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">Visão Geral</h1>
          <p className="mt-2 text-sm text-gray-500">Acompanhe a performance financeira e operacional da loja.</p>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/admin/analytics" className="flex items-center gap-2 rounded-xl bg-gray-100 px-4 py-2 text-sm font-bold text-gray-900 transition-all hover:bg-gray-200">
            <TrendingUp className="h-4 w-4" />
            Relatórios Detalhados
          </Link>
        </div>
      </div>
      
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {metrics.map((metric) => (
          metric.link ? (
            <Link href={metric.link} key={metric.title} className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all group cursor-pointer block">
               <div className="flex items-center justify-between">
                <p className="text-sm font-bold text-gray-500 uppercase tracking-widest">{metric.title}</p>
                <div className={`p-2 rounded-xl bg-gray-50 group-hover:bg-gray-100 transition-colors ${metric.color}`}>
                  <metric.icon className="h-5 w-5" />
                </div>
              </div>
              <div className="mt-4 flex items-baseline gap-2">
                <p className="text-3xl font-black text-black">{metric.value}</p>
                <span className="text-sm font-bold text-gray-400">
                  {metric.trend}
                </span>
              </div>
            </Link>
          ) : (
            <div key={metric.title} className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-sm font-bold text-gray-500 uppercase tracking-widest">{metric.title}</p>
                <div className={`p-2 rounded-xl bg-gray-50 ${metric.color}`}>
                  <metric.icon className="h-5 w-5" />
                </div>
              </div>
              <div className="mt-4 flex items-baseline gap-2">
                <p className="text-3xl font-black text-black">{metric.value}</p>
                <span className="text-sm font-bold text-gray-400">
                  {metric.trend}
                </span>
              </div>
            </div>
          )
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Inventário Summary Card */}
        <div className="rounded-xl border border-gray-200 bg-white overflow-hidden shadow-sm flex flex-col">
          <div className="p-6 border-b border-gray-100 bg-gray-50/50">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-black flex items-center gap-2">
                <Package className="h-5 w-5 text-gray-400" />
                Valor de Inventário
              </h2>
              <span className="text-xs font-bold px-2 py-1 bg-gray-200 rounded-md text-gray-600 uppercase tracking-wider">Métricas de Catálogo</span>
            </div>
          </div>
          <div className="p-6 flex-1 flex flex-col justify-center space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
              <span className="text-sm font-medium text-gray-500 uppercase tracking-wider">Custo Total Produtos</span>
              <span className="text-xl font-bold text-gray-900">{new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR' }).format(catalogTotalCost)}</span>
            </div>
            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
              <span className="text-sm font-medium text-gray-500 uppercase tracking-wider">Valor Bruto de Venda</span>
              <span className="text-xl font-bold text-gray-900">{new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR' }).format(catalogTotalValue)}</span>
            </div>
            <div className="flex items-center justify-between pt-2">
              <span className="text-sm font-bold text-black uppercase tracking-wider">Lucro Potencial (Inventário)</span>
              <span className={`text-2xl font-black ${catalogPotentialProfit >= 0 ? 'text-green-600' : 'text-red-500'}`}>
                {catalogPotentialProfit >= 0 ? '+' : ''}{new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR' }).format(catalogPotentialProfit)}
              </span>
            </div>
          </div>
        </div>

        {/* Últimos Pedidos */}
        <div className="rounded-xl border border-gray-200 bg-white overflow-hidden shadow-sm flex flex-col">
          <div className="p-6 border-b border-gray-100 flex items-center justify-between">
            <h2 className="text-lg font-bold text-black flex items-center gap-2">
              <ShoppingBag className="h-5 w-5 text-gray-400" />
              Últimos Pedidos
            </h2>
            <Link href="/admin/orders" className="text-sm font-bold text-blue-600 hover:text-blue-800 transition-colors">
              Ver Todos
            </Link>
          </div>
          <div className="p-0 overflow-x-auto">
            {orders && orders.length > 0 ? (
              <table className="min-w-full divide-y divide-gray-100 text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left font-bold text-gray-500 uppercase tracking-wider text-[10px]">ID</th>
                    <th className="px-6 py-3 text-left font-bold text-gray-500 uppercase tracking-wider text-[10px]">Data</th>
                    <th className="px-6 py-3 text-left font-bold text-gray-500 uppercase tracking-wider text-[10px]">Status</th>
                    <th className="px-6 py-3 text-right font-bold text-gray-500 uppercase tracking-wider text-[10px]">Valor</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {orders.slice(0, 5).map((order) => (
                    <tr key={order.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-6 py-4 font-mono text-xs text-gray-500">#{order.id.split('-')[0]}</td>
                      <td className="px-6 py-4 text-gray-900">{new Date(order.created_at).toLocaleDateString('pt-PT')}</td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-bold ${
                          order.status === 'paid' ? 'bg-green-100 text-green-800' : 
                          order.status === 'shipped' ? 'bg-blue-100 text-blue-800' : 
                          'bg-yellow-100 text-yellow-800'
                        }`}>
                          {order.status.toUpperCase()}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right font-bold text-gray-900">
                        {new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR' }).format(order.amount_total / 100)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-gray-400">
                <ShoppingBag className="h-12 w-12 mb-4 text-gray-200" />
                <p>Nenhum pedido recebido ainda.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
