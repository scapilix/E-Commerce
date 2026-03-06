"use client";

import { useState } from 'react';
import { createClient } from '@/lib/supabase-browser';
import { Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function DeleteProductButton({ id }: { id: string }) {
  const [isDeleting, setIsDeleting] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  const handleDelete = async () => {
    if (!window.confirm('Tem certeza que deseja excluir permanentemente este produto?')) {
      return;
    }

    setIsDeleting(true);

    try {
      const { error } = await supabase.from('products').delete().eq('id', id);

      if (error) {
        throw error;
      }

      router.refresh();
    } catch (err) {
      console.error('Falha ao excluir produto:', err);
      alert('Não foi possível excluir o produto. Verifique se ele não está atrelado a algum pedido.');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <button 
      onClick={handleDelete}
      disabled={isDeleting}
      className="p-2 hover:bg-red-50 rounded-md hover:text-red-500 transition-colors disabled:opacity-50" 
      title="Excluir"
    >
      <Trash2 className="h-4 w-4" />
    </button>
  );
}
