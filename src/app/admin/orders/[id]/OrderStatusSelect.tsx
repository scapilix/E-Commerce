"use client";

import { useState } from 'react';
import { createClient } from '@/lib/supabase-browser';
import { Save, RefreshCw } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface Props {
  orderId: string;
  initialStatus: string;
  initialTracking: string;
}

export default function OrderStatusSelect({ orderId, initialStatus, initialTracking }: Props) {
  const [status, setStatus] = useState(initialStatus);
  const [tracking, setTracking] = useState(initialTracking);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState('');
  const router = useRouter();
  const supabase = createClient();

  const handleSave = async () => {
    setIsSaving(true);
    setMessage('');

    try {
      const { error } = await supabase
        .from('orders')
        .update({ 
          status: status,
          tracking_code: tracking
        })
        .eq('id', orderId);

      if (error) throw error;
      
      setMessage('Logística atualizada com sucesso.');
      router.refresh();
      
    } catch (err) {
      console.error(err);
      setMessage('Erro ao salvar as informações.');
    } finally {
      setIsSaving(false);
      setTimeout(() => setMessage(''), 3000);
    }
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <label className="text-xs font-bold tracking-widest uppercase text-neutral-500">Status do Pedido</label>
        <select 
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="w-full border-b border-neutral-300 bg-transparent px-0 py-2 font-medium text-black focus:border-black focus:outline-none"
        >
          <option value="pending">Aguardando Pagamento</option>
          <option value="paid">Pago (Preparando Envio)</option>
          <option value="shipped">Enviado</option>
          <option value="delivered">Entregue</option>
          <option value="canceled">Cancelado</option>
        </select>
      </div>

      <div className="space-y-2">
        <label className="text-xs font-bold tracking-widest uppercase text-neutral-500">Código de Rastreio</label>
        <input 
          type="text" 
          value={tracking}
          onChange={(e) => setTracking(e.target.value)}
          placeholder="Ex: OOXXXXXXXXXBR"
          className="w-full border-b border-neutral-300 bg-transparent px-0 py-2 font-medium text-black focus:border-black focus:outline-none uppercase"
        />
      </div>

      <button 
        onClick={handleSave}
        disabled={isSaving}
        className="w-full mt-2 flex items-center justify-center gap-2 bg-black py-3 text-xs font-bold tracking-widest uppercase text-white hover:bg-neutral-800 disabled:opacity-50 transition-colors"
      >
        {isSaving ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
        {isSaving ? 'Atualizando...' : 'Atualizar Logística'}
      </button>

      {message && (
        <p className={`text-xs text-center font-medium ${message.includes('Erro') ? 'text-red-500' : 'text-green-600'}`}>
          {message}
        </p>
      )}
    </div>
  );
}
