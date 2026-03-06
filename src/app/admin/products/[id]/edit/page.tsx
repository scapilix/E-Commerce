"use client";

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase-browser';
import { ArrowLeft, Save, Upload } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

export default function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const router = useRouter();
  const supabase = createClient();
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    sku: '',
    description: '',
    category: '',
    price: '',
    compare_at_price: '',
    meta_title: '',
    meta_description: '',
    image_url: '',
    image_url_2: '',
    cost_price: '',
  });

  useEffect(() => {
    async function fetchProduct() {
      try {
        const { data, error } = await supabase
          .from('products')
          .select('*')
          .eq('id', resolvedParams.id)
          .single();

        if (error) throw error;
        if (data) {
          setFormData({
            name: data.name || '',
            sku: data.sku || '',
            description: data.description || '',
            category: data.category || '',
            price: data.price ? data.price.toString().replace('.', ',') : '',
            compare_at_price: data.compare_at_price ? data.compare_at_price.toString().replace('.', ',') : '',
            meta_title: data.meta_title || '',
            meta_description: data.meta_description || '',
            image_url: data.image_url || '',
            image_url_2: data.image_url_2 || '',
            cost_price: data.cost_price ? data.cost_price.toString().replace('.', ',') : '',
          });
        }
      } catch (err: unknown) {
        console.error(err);
        setError('Erro ao carregar produto.');
      } finally {
        setIsLoading(false);
      }
    }
    fetchProduct();
  }, [resolvedParams.id, supabase]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, field: 'image_url' | 'image_url_2') => {
    if (!e.target.files || e.target.files.length === 0) return;
    
    setIsSaving(true);
    const file = e.target.files[0];
    const fileExt = file.name.split('.').pop();
    const fileName = `${Math.random()}.${fileExt}`;
    const filePath = `${resolvedParams.id}/${fileName}`;
    
    try {
      // 1. Upload to Supabase Storage
      const { error: uploadError } = await supabase.storage
        .from('products-images')
        .upload(filePath, file);
        
      if (uploadError) throw uploadError;

      // 2. Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('products-images')
        .getPublicUrl(filePath);

      // 3. Update local state
      setFormData({ ...formData, [field]: publicUrl });

    } catch (err: unknown) {
      console.error(err);
      alert('Erro ao fazer upload da imagem. O bucket "products-images" foi criado?');
    } finally {
      setIsSaving(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setError(null);

    try {
      const priceValue = parseFloat(formData.price.replace(',', '.'));
      const compareValue = formData.compare_at_price ? parseFloat(formData.compare_at_price.replace(',', '.')) : null;

      if (isNaN(priceValue)) throw new Error('Preço inválido.');

      const { error: dbError } = await supabase
        .from('products')
        .update({
          name: formData.name,
          sku: formData.sku,
          description: formData.description,
          category: formData.category,
          price: priceValue,
          compare_at_price: compareValue,
          meta_title: formData.meta_title,
          meta_description: formData.meta_description,
          image_url: formData.image_url,
          image_url_2: formData.image_url_2,
          cost_price: formData.cost_price ? parseFloat(formData.cost_price.replace(',', '.')) : 0,
        })
        .eq('id', resolvedParams.id);

      if (dbError) throw dbError;

      // Revalidate cache
      await fetch('/api/revalidate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ path: '/products' }),
      });

      router.push('/admin/products');
      router.refresh(); // Trigger soft reload of server components
    } catch (err: any) {
      console.error('Erro completo capturado:', err);
      // Supabase error objects can be tricky to stringify directly
      const errorMessage = err.message || err.details || (typeof err === 'object' ? JSON.stringify(err) : String(err));
      setError(`Erro técnico: ${errorMessage}`);
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) return <div className="p-8 text-center text-gray-500">Carregando editor...</div>;

  return (
    <div className="space-y-8 max-w-4xl mx-auto pb-20">
      <div className="flex items-center gap-4">
        <Link href="/admin/products" className="p-2 hover:bg-gray-100 rounded-full transition-colors">
          <ArrowLeft className="h-5 w-5 text-gray-500" />
        </Link>
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">Editar Produto</h1>
          <p className="mt-1 text-sm text-gray-500">Gerencie fotos, preços e SEO para {formData.name}</p>
        </div>
      </div>

      {error && (
        <div className="rounded-sm bg-red-50 p-4 text-sm font-medium text-red-600 border border-red-100">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Coluna Principal (2/3) */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Informações Básicas */}
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm space-y-6">
            <h2 className="text-lg font-bold">Informações Básicas</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-bold tracking-widest uppercase text-neutral-500" htmlFor="name">Nome do Produto</label>
                <input id="name" name="name" type="text" required value={formData.name} onChange={handleChange} className="w-full border-b border-neutral-300 bg-transparent px-0 py-2 font-medium text-black focus:border-black focus:outline-none" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold tracking-widest uppercase text-neutral-500" htmlFor="sku">SKU</label>
                <input id="sku" name="sku" type="text" required value={formData.sku} onChange={handleChange} className="w-full border-b border-neutral-300 bg-transparent px-0 py-2 font-medium text-black focus:border-black focus:outline-none uppercase" />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold tracking-widest uppercase text-neutral-500" htmlFor="description">Descrição</label>
              <textarea id="description" name="description" rows={5} value={formData.description} onChange={handleChange} className="w-full border-b border-neutral-300 bg-transparent px-0 py-2 font-medium text-black focus:border-black focus:outline-none resize-none" />
            </div>
          </div>

          {/* Precificação */}
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm space-y-6">
            <h2 className="text-lg font-bold">Precificação (€)</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-bold tracking-widest uppercase text-neutral-500" htmlFor="price">Preço de Venda *</label>
                <input id="price" name="price" type="text" required value={formData.price} onChange={handleChange} className="w-full border-b border-neutral-300 bg-transparent px-0 py-2 font-medium text-black focus:border-black focus:outline-none" placeholder="0,00" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold tracking-widest uppercase text-neutral-500" htmlFor="compare_at_price">Preço Promocional (De €)</label>
                <input id="compare_at_price" name="compare_at_price" type="text" value={formData.compare_at_price} onChange={handleChange} className="w-full border-b border-neutral-300 bg-transparent px-0 py-2 font-medium text-black focus:border-black focus:outline-none" placeholder="Opcional" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold tracking-widest uppercase text-neutral-500" htmlFor="cost_price">Preço de Custo (€)</label>
                <input id="cost_price" name="cost_price" type="text" value={formData.cost_price} onChange={handleChange} className="w-full border-b border-neutral-300 bg-transparent px-0 py-2 font-medium text-black focus:border-black focus:outline-none" placeholder="O que você pagou" />
              </div>
            </div>

            {/* Calculadora de Lucro */}
            <div className="mt-6 p-4 bg-gray-50 rounded-lg border border-gray-100 flex flex-col md:flex-row gap-8">
              <div>
                <p className="text-[10px] font-black uppercase tracking-tighter text-gray-400">Lucro Estimado</p>
                <p className="text-xl font-black text-green-600">
                  {(() => {
                    const price = parseFloat(formData.price.replace(',', '.')) || 0;
                    const cost = parseFloat(formData.cost_price.replace(',', '.')) || 0;
                    const profit = price - cost;
                    return new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR' }).format(profit);
                  })()}
                </p>
              </div>
              <div>
                <p className="text-[10px] font-black uppercase tracking-tighter text-gray-400">Margem</p>
                <p className="text-xl font-black text-black">
                  {(() => {
                    const price = parseFloat(formData.price.replace(',', '.')) || 0;
                    const cost = parseFloat(formData.cost_price.replace(',', '.')) || 0;
                    if (price <= 0) return '0%';
                    const margin = ((price - cost) / price) * 100;
                    return `${margin.toFixed(1)}%`;
                  })()}
                </p>
              </div>
            </div>
          </div>

          {/* SEO */}
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm space-y-6">
            <h2 className="text-lg font-bold">SEO Básico (Google)</h2>
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-bold tracking-widest uppercase text-neutral-500" htmlFor="meta_title">Título da Página</label>
                <input id="meta_title" name="meta_title" type="text" value={formData.meta_title} onChange={handleChange} className="w-full border-b border-neutral-300 bg-transparent px-0 py-2 font-medium text-black focus:border-black focus:outline-none" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold tracking-widest uppercase text-neutral-500" htmlFor="meta_description">Descrição de Pesquisa</label>
                <textarea id="meta_description" name="meta_description" rows={2} value={formData.meta_description} onChange={handleChange} className="w-full border-b border-neutral-300 bg-transparent px-0 py-2 font-medium text-black focus:border-black focus:outline-none" />
              </div>
            </div>
          </div>

        </div>

        {/* Coluna Lateral (1/3) */}
        <div className="space-y-8">
          
          {/* Categoria */}
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm space-y-4">
            <h2 className="text-lg font-bold">Organização</h2>
            <div className="space-y-2">
              <label className="text-xs font-bold tracking-widest uppercase text-neutral-500" htmlFor="category">Categoria *</label>
              <select id="category" name="category" required value={formData.category} onChange={handleChange} className="w-full border-b border-neutral-300 bg-transparent px-0 py-2 font-medium text-black focus:border-black focus:outline-none">
                <option value="Vestidos">Vestidos</option>
                <option value="Acessórios">Acessórios</option>
                <option value="Calçados">Calçados</option>
                <option value="Blusas">Blusas</option>
                <option value="Calças">Calças</option>
              </select>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm space-y-4">
            <h2 className="text-lg font-bold">Mídia Principal</h2>
            
            {formData.image_url ? (
              <div className="relative aspect-[3/4] w-full bg-gray-100 rounded-lg overflow-hidden group">
                <Image 
                  src={formData.image_url} 
                  alt="Preview" 
                  fill 
                  sizes="(max-width: 768px) 100vw, 400px"
                  className="object-cover" 
                />
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center z-10">
                  <label className="cursor-pointer bg-white text-black text-xs font-bold px-4 py-2 rounded-full hover:scale-105 transition-transform">
                    Trocar Imagem
                    <input type="file" className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, 'image_url')} disabled={isSaving} />
                  </label>
                </div>
              </div>
            ) : (
              <label className="cursor-pointer flex flex-col items-center justify-center aspect-[3/4] w-full border-2 border-dashed border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                <Upload className="h-6 w-6 text-gray-400 mb-2" />
                <span className="text-sm font-medium text-gray-500">Upload de Foto</span>
                <input type="file" className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, 'image_url')} disabled={isSaving} />
              </label>
            )}
            <p className="text-[10px] text-gray-400 text-center uppercase tracking-widest">Suporta JPG, PNG</p>
          </div>

          {/* Mídia Secundária */}
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm space-y-4">
            <h2 className="text-lg font-bold">Mídia Secundária</h2>
            
            {formData.image_url_2 ? (
              <div className="relative aspect-[3/4] w-full bg-gray-100 rounded-lg overflow-hidden group">
                <Image 
                  src={formData.image_url_2} 
                  alt="Preview 2" 
                  fill 
                  sizes="(max-width: 768px) 100vw, 400px"
                  className="object-cover" 
                />
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center z-10">
                  <label className="cursor-pointer bg-white text-black text-xs font-bold px-4 py-2 rounded-full hover:scale-105 transition-transform">
                    Trocar Imagem
                    <input type="file" className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, 'image_url_2')} disabled={isSaving} />
                  </label>
                </div>
              </div>
            ) : (
              <label className="cursor-pointer flex flex-col items-center justify-center aspect-[3/4] w-full border-2 border-dashed border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                <Upload className="h-6 w-6 text-gray-400 mb-2" />
                <span className="text-sm font-medium text-gray-500">Upload Secundário</span>
                <input type="file" className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, 'image_url_2')} disabled={isSaving} />
              </label>
            )}
            <p className="text-[10px] text-gray-400 text-center uppercase tracking-widest">Ideal para outras cores ou ângulos</p>
          </div>

        </div>

        {/* Footer Actions */}
        <div className="lg:col-span-3 pt-6 border-t border-gray-200 flex justify-end gap-4 sticky bottom-0 bg-[#faf9f6]/90 backdrop-blur-md p-4 -mx-4">
          <Link href="/admin/products" className="px-6 py-3 text-sm font-bold text-gray-600 hover:text-black transition-colors">
            Cancelar
          </Link>
          <button
            type="submit"
            disabled={isSaving}
            className="flex items-center gap-2 bg-black px-8 py-3 text-sm font-bold tracking-widest uppercase text-white transition-all hover:bg-neutral-800 disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            {isSaving ? 'Salvando...' : 'Salvar Alterações'}
          </button>
        </div>
      </form>
    </div>
  );
}
