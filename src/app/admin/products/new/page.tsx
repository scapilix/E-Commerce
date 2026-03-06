"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase-browser';
import { ArrowLeft, Upload, Save } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

export default function NewProductPage() {
  const router = useRouter();
  const supabase = createClient();
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    sku: '',
    description: '',
    category: '',
    price: '',
    cost_price: '',
    image_url: '',
    image_url_2: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, field: 'image_url' | 'image_url_2') => {
    if (!e.target.files || e.target.files.length === 0) return;
    
    setIsSaving(true);
    const file = e.target.files[0];
    const fileExt = file.name.split('.').pop();
    const fileName = `${Math.random()}.${fileExt}`;
    // For new products, we use a 'temp' folder since we don't have the ID yet
    // Or we can just use a random folder name
    const filePath = `new-products/${fileName}`;
    
    try {
      const { error: uploadError } = await supabase.storage
        .from('products-images')
        .upload(filePath, file);
        
      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('products-images')
        .getPublicUrl(filePath);

      setFormData({ ...formData, [field]: publicUrl });

    } catch (err: unknown) {
      console.error(err);
      alert('Erro ao fazer upload da imagem.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const priceValue = parseFloat(formData.price.replace(',', '.'));
      
      if (isNaN(priceValue)) {
        throw new Error('Preço inválido.');
      }

      const { error: dbError } = await supabase.from('products').insert([
        {
          name: formData.name,
          sku: formData.sku,
          description: formData.description,
          category: formData.category,
          price: priceValue,
          cost_price: formData.cost_price ? parseFloat(formData.cost_price.replace(',', '.')) : 0,
          image_url: formData.image_url,
          image_url_2: formData.image_url_2,
        }
      ]);

      if (dbError) throw dbError;

      router.push('/admin/products');
      router.refresh();
    } catch (err: unknown) {
      console.error(err);
      const errorMessage = err instanceof Error ? err.message : 'Erro ao criar o produto.';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto pb-20">
      <div className="flex items-center gap-4">
        <Link href="/admin/products" className="p-2 hover:bg-gray-100 rounded-full transition-colors">
          <ArrowLeft className="h-5 w-5 text-gray-500" />
        </Link>
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">Novo Produto</h1>
          <p className="mt-1 text-sm text-gray-500">Adicione um novo item ao catálogo da loja.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm space-y-6">
            {error && (
              <div className="rounded-sm bg-red-50 p-4 text-sm font-medium text-red-600 border border-red-100">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-bold tracking-widest uppercase text-neutral-500" htmlFor="name">
                  Nome do Produto
                </label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full border-b border-neutral-300 bg-transparent px-0 py-2 font-medium text-black focus:border-black focus:outline-none"
                  placeholder="Ex: Vestido Seda Minimalista"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold tracking-widest uppercase text-neutral-500" htmlFor="sku">
                  SKU (Referência)
                </label>
                <input
                  id="sku"
                  name="sku"
                  type="text"
                  required
                  value={formData.sku}
                  onChange={handleChange}
                  className="w-full border-b border-neutral-300 bg-transparent px-0 py-2 font-medium text-black focus:border-black focus:outline-none uppercase"
                  placeholder="Ex: ES-V02"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold tracking-widest uppercase text-neutral-500" htmlFor="description">
                Descrição
              </label>
              <textarea
                id="description"
                name="description"
                rows={4}
                value={formData.description}
                onChange={handleChange}
                className="w-full border-b border-neutral-300 bg-transparent px-0 py-2 font-medium text-black focus:border-black focus:outline-none resize-none"
                placeholder="Detalhes do produto..."
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-bold tracking-widest uppercase text-neutral-500" htmlFor="category">
                  Categoria
                </label>
                <select
                  id="category"
                  name="category"
                  required
                  value={formData.category}
                  onChange={handleChange}
                  className="w-full border-b border-neutral-300 bg-transparent px-0 py-2 font-medium text-black focus:border-black focus:outline-none"
                >
                  <option value="" disabled>Selecione uma categoria</option>
                  <option value="Vestidos">Vestidos</option>
                  <option value="Acessórios">Acessórios</option>
                  <option value="Calçados">Calçados</option>
                  <option value="Blusas">Blusas</option>
                  <option value="Calças">Calças</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold tracking-widest uppercase text-neutral-500" htmlFor="price">
                  Preço de Venda (€)
                </label>
                <input
                  id="price"
                  name="price"
                  type="text"
                  required
                  value={formData.price}
                  onChange={handleChange}
                  className="w-full border-b border-neutral-300 bg-transparent px-0 py-2 font-medium text-black focus:border-black focus:outline-none"
                  placeholder="0,00"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold tracking-widest uppercase text-neutral-500" htmlFor="cost_price">
                  Preço de Custo (€)
                </label>
                <input
                  id="cost_price"
                  name="cost_price"
                  type="text"
                  value={formData.cost_price}
                  onChange={handleChange}
                  className="w-full border-b border-neutral-300 bg-transparent px-0 py-2 font-medium text-black focus:border-black focus:outline-none"
                  placeholder="0,00"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm space-y-4">
            <h2 className="text-lg font-bold">Mídia Principal</h2>
            {formData.image_url ? (
              <div className="relative aspect-[3/4] w-full bg-gray-50 rounded-lg overflow-hidden group border">
                <Image src={formData.image_url} alt="Preview" fill sizes="400px" className="object-cover" />
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center z-10">
                  <label className="cursor-pointer bg-white text-black text-[10px] font-bold px-4 py-2 rounded-full">
                    Trocar
                    <input type="file" className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, 'image_url')} />
                  </label>
                </div>
              </div>
            ) : (
              <label className="cursor-pointer flex flex-col items-center justify-center aspect-[3/4] w-full border-2 border-dashed border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                <Upload className="h-6 w-6 text-gray-400 mb-2" />
                <span className="text-sm font-medium text-gray-500">Foto Principal</span>
                <input type="file" className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, 'image_url')} />
              </label>
            )}
          </div>

          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm space-y-4">
            <h2 className="text-lg font-bold">Mídia Secundária</h2>
            {formData.image_url_2 ? (
              <div className="relative aspect-[3/4] w-full bg-gray-50 rounded-lg overflow-hidden group border">
                <Image src={formData.image_url_2} alt="Preview 2" fill sizes="400px" className="object-cover" />
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center z-10">
                  <label className="cursor-pointer bg-white text-black text-[10px] font-bold px-4 py-2 rounded-full">
                    Trocar
                    <input type="file" className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, 'image_url_2')} />
                  </label>
                </div>
              </div>
            ) : (
              <label className="cursor-pointer flex flex-col items-center justify-center aspect-[3/4] w-full border-2 border-dashed border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                <Upload className="h-6 w-6 text-gray-400 mb-2" />
                <span className="text-sm font-medium text-gray-500">Foto Secundária</span>
                <input type="file" className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, 'image_url_2')} />
              </label>
            )}
          </div>
        </div>

        <div className="lg:col-span-3 pt-6 border-t border-gray-200 flex justify-end gap-4 sticky bottom-0 bg-[#faf9f6]/90 backdrop-blur-md p-4 -mx-4">
          <Link href="/admin/products" className="px-6 py-3 text-sm font-bold text-gray-600 hover:text-black transition-colors">
            Cancelar
          </Link>
          <button
            type="submit"
            disabled={isLoading || isSaving}
            className="flex items-center gap-2 bg-black px-8 py-3 text-sm font-bold tracking-widest uppercase text-white transition-all hover:bg-neutral-800 disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            {isLoading ? 'Salvando...' : 'Salvar Produto'}
          </button>
        </div>
      </form>
    </div>
  );
}
