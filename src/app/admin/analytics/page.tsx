import { createClient } from '@/lib/supabase-server';
import { DollarSign, TrendingUp, Package, BarChart3, ArrowUpRight } from 'lucide-react';
import Image from 'next/image';

export default async function AdminAnalyticsPage() {
  const supabase = await createClient();

  // Fetch Paid/Shipped Orders
  const { data: orders, error: ordersError } = await supabase
    .from('orders')
    .select('id, created_at, amount_total, status')
    .in('status', ['paid', 'shipped']);

  if (ordersError) console.error("Error fetching orders for analytics:", ordersError);

  // Calculate Financials
  let grossRevenue = 0;
  let totalCostOfGoodsSold = 0;
  const topProducts: any[] = [];

  if (orders) {
    orders.forEach(order => {
      grossRevenue += (order.amount_total / 100);
    });
  }

  // Note: Due to order_items not being tracked in earlier phases, we cannot accurately calculate COGS here yet.
  // This will require an OMS upgrade to track line items per order.
  const netProfit = grossRevenue - totalCostOfGoodsSold;
  const averageMargin = grossRevenue > 0 ? (netProfit / grossRevenue) * 100 : 0;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">Relatórios Financeiros</h1>
          <p className="mt-2 text-sm text-gray-500">Acompanhe a lucratividade e o desempenho de vendas.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-bold text-gray-500 uppercase tracking-widest">Receita Bruta</p>
            <div className={`p-2 rounded-xl bg-blue-50 text-blue-600`}>
              <DollarSign className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <p className="text-3xl font-black text-black">
              {new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR' }).format(grossRevenue)}
            </p>
            <span className="text-sm font-bold text-gray-400">Total Vendas</span>
          </div>
        </div>
        
        <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-bold text-gray-500 uppercase tracking-widest">Custo de Mercadoria</p>
            <div className={`p-2 rounded-xl bg-orange-50 text-orange-600`}>
              <Package className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <p className="text-3xl font-black text-black">
              {new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR' }).format(totalCostOfGoodsSold)}
            </p>
            <span className="text-sm font-bold text-gray-400">CPV</span>
          </div>
        </div>
        
        <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-bold text-gray-500 uppercase tracking-widest">Lucro Líquido Estimado</p>
            <div className={`p-2 rounded-xl bg-green-50 text-green-600`}>
              <TrendingUp className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <p className={`text-3xl font-black ${netProfit >= 0 ? 'text-green-600' : 'text-red-500'}`}>
              {new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR' }).format(netProfit)}
            </p>
            <span className="text-sm font-bold text-gray-400">Bruto - CPV</span>
          </div>
        </div>

        <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-bold text-gray-500 uppercase tracking-widest">Margem Média</p>
            <div className={`p-2 rounded-xl bg-purple-50 text-purple-600`}>
              <BarChart3 className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <p className="text-3xl font-black text-black">
              {averageMargin.toFixed(1)}%
            </p>
            <span className="text-sm font-bold text-gray-400">Sobre a Receita</span>
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm flex flex-col">
        <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
          <h2 className="text-lg font-bold text-black flex items-center gap-2">
            <ArrowUpRight className="h-5 w-5 text-gray-400" />
            Top Produtos por Lucratividade
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 text-sm text-left">
            <thead className="bg-gray-50 text-gray-500 uppercase font-black tracking-widest text-[10px]">
              <tr>
                <th scope="col" className="px-6 py-4">Produto</th>
                <th scope="col" className="px-6 py-4 text-center">Unidades Vendidas</th>
                <th scope="col" className="px-6 py-4 text-right">Receita Bruta</th>
                <th scope="col" className="px-6 py-4 text-right">Lucro Gerado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 bg-white">
              {topProducts.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-gray-500 font-medium">
                    Nenhuma venda registrada ainda para calcular o ranking.
                  </td>
                </tr>
              ) : (
                topProducts.map((product, index) => (
                  <tr key={product.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-4">
                        <div className="w-6 text-center font-black text-gray-300">
                          {index + 1}
                        </div>
                        <div className="h-10 w-8 flex-shrink-0 bg-gray-100 rounded-md overflow-hidden relative text-center flex items-center justify-center">
                           {product.image_url ? (
                             <Image 
                               src={product.image_url} 
                               alt={product.name} 
                               fill 
                               sizes="32px"
                               className="object-cover"
                             />
                           ) : (
                             <div className="text-[8px] text-gray-400">AG</div>
                           )}
                        </div>
                        <div>
                          <div className="font-bold text-gray-900">{product.name}</div>
                          <div className="text-gray-500 text-xs mt-0.5">{product.sku}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <span className="font-bold text-gray-700 bg-gray-100 px-3 py-1 rounded-full">
                        {product.unitsSold}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right font-medium text-gray-600">
                      {new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR' }).format(product.revenueGenerated)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <div className="text-green-600 font-extrabold text-base">
                        {new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR' }).format(product.profitGenerated)}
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
