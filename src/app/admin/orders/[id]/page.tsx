import { supabase } from '@/lib/supabase';
import { ArrowLeft, Truck, Package, RotateCcw } from 'lucide-react';
import Link from 'next/link';
import OrderStatusSelect from './OrderStatusSelect';

export default async function AdminOrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  // Fetch order details
  const { data: order, error } = await supabase
    .from('orders')
    .select('*')
    .eq('id', id)
    .single();

  if (error || !order) {
    return (
      <div className="p-8 text-center">
        <h2 className="text-xl font-bold">Pedido não encontrado.</h2>
        <Link href="/admin/orders" className="text-blue-500 hover:underline mt-4 inline-block">Voltar para Pedidos</Link>
      </div>
    );
  }

  const items = order.order_items || [];

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-20">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/admin/orders" className="p-2 hover:bg-gray-100 rounded-full transition-colors">
          <ArrowLeft className="h-5 w-5 text-gray-500" />
        </Link>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold tracking-tight text-gray-900">Pedido #{order.id?.toString().padStart(5, '0')}</h1>
            <span className={`inline-block rounded-full px-3 py-1 text-xs font-bold uppercase tracking-widest ${
              order.status === 'paid' ? 'bg-green-50 text-green-600' :
              order.status === 'shipped' ? 'bg-blue-50 text-blue-600' :
              order.status === 'delivered' ? 'bg-purple-50 text-purple-600' :
              'bg-gray-100 text-gray-600'
            }`}>
              {order.status === 'paid' ? 'Pago' : order.status}
            </span>
          </div>
          <p className="mt-1 text-sm text-gray-500">{new Date(order.created_at).toLocaleString('pt-BR')}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Main Column - Order Items */}
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-lg font-bold">Itens do Pedido</h2>
            </div>
            <div className="p-6">
              <ul className="divide-y divide-gray-100">
                {items.map((item: any) => (
                  <li key={item.id} className="py-4 flex items-center gap-6">
                    <div className="h-16 w-12 flex-shrink-0 bg-gray-50 rounded-md overflow-hidden relative border border-gray-100">
                      {item.products?.image_url ? (
                        <img src={item.products.image_url} alt={item.products.name} className="object-cover w-full h-full" />
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center text-[8px] font-bold text-gray-300">SEM FOTO</div>
                      )}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-bold text-gray-900">{item.products?.name || 'Produto Não Encontrado'}</h3>
                      <p className="text-xs text-gray-500 mt-1 uppercase tracking-widest">{item.products?.sku || 'N/A'} • Qtd: {item.quantity}</p>
                    </div>
                    <div className="text-right font-bold">
                      {new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR' }).format(item.price)}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
            
            {/* Totals */}
            <div className="bg-gray-50 p-6 border-t border-gray-200">
              <div className="space-y-3 text-sm">
                <div className="flex justify-between text-gray-500">
                  <span>Subtotal</span>
                  <span>{new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR' }).format(order.amount_total / 100)}</span>
                </div>
                <div className="flex justify-between text-gray-500">
                  <span>Frete</span>
                  <span>Calculado no Checkout</span>
                </div>
                <div className="flex justify-between text-lg font-black text-black pt-4 border-t border-gray-200">
                  <span>Total Pago</span>
                  <span>{new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR' }).format(order.amount_total / 100)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar - Customer & Logistics */}
        <div className="space-y-8">
          
          {/* Logistics Action Card */}
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm space-y-6">
            <div className="flex items-center gap-2 text-black mb-4">
              <Truck className="h-5 w-5" />
              <h2 className="text-lg font-bold">Logística</h2>
            </div>
            
            {/* Interactive Client Component for Status & Tracking */}
            <OrderStatusSelect 
              orderId={order.id} 
              initialStatus={order.status} 
              initialTracking={order.tracking_code || ''} 
            />
          </div>

          {/* Customer Info */}
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm space-y-4">
            <h2 className="text-lg font-bold">Cliente</h2>
            <div className="text-sm">
              <p className="text-gray-500 mb-1">E-mail de Contato</p>
              <a href={`mailto:${order.customer_email}`} className="font-medium text-black hover:underline">
                {order.customer_email}
              </a>
            </div>
            <div className="pt-4 border-t border-gray-100 text-sm">
              <p className="text-gray-500 mb-1">ID da Sessão Stripe</p>
              <p className="font-mono text-xs text-gray-400 break-all">{order.stripe_session_id}</p>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
