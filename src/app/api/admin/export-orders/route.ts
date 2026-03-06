import { supabase } from '@/lib/supabase';
import { createClient } from '@/lib/supabase-server';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  // Segurança básica via SSR Auth
  const supabaseServer = await createClient();
  const { data: { user } } = await supabaseServer.auth.getUser();

  if (!user || (user.user_metadata?.role !== 'admin' && user.email !== 'admin@antigravity.com')) {
    return new NextResponse('Unauthorized', { status: 401 });
  }

  const { data: orders } = await supabase
    .from('orders')
    .select('*')
    .order('created_at', { ascending: false });

  if (!orders) {
    return NextResponse.json({ error: 'Nenhum pedido encontrado' }, { status: 404 });
  }

  const csvHeader = 'ID,Data,Email,Total,Status,Metodo_Pagamento\n';
  const csvRows = orders.map(o => 
    `${o.id},${o.created_at},${o.customer_email || ''},${(o.amount_total / 100).toFixed(2)},${o.status},${o.payment_method_types?.[0] || ''}`
  ).join('\n');
  
  const csvContent = csvHeader + csvRows;

  return new NextResponse(csvContent, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="relatorio_vendas_antigravity.csv"',
    },
  });
}
