import { supabase } from '@/lib/supabase';
import ProductGallery from '@/components/storefront/ProductGallery';
import AddToCartButton from '@/components/storefront/AddToCartButton';
import { ShieldCheck, Truck, RefreshCcw } from 'lucide-react';
import { Product } from '@/types';

interface ProductDetailsPageProps {
  params: Promise<{ id: string }>;
}

export default async function ProductDetailsPage({ params }: ProductDetailsPageProps) {
  const { id } = await params;
  
  let product: Product | null = null;
  
  try {
    const { data } = await supabase
      .from('products')
      .select('*')
      .eq('id', id)
      .single();
    
    if (data) {
        product = data as Product;
    }
  } catch (err) {
      console.error('Fetch failed, using fallback', err);
  }

  // Fallback se não encontrar o banco ou usar links dummy do front-end
  if (!product) {
       product = {
        id: id,
        name: `Produto Exclusivo ${id}`,
        price: 299.90,
        category: 'Exclusivos',
        sku: `AG-${id}`,
        description: 'Design de alta performance com materiais sustentáveis e engenharia de ponta. A coleção Antigravity redefine o que é possível. Modelagem ajustada para o máximo conforto durante o dia a dia e treinos intensos.',
        created_at: new Date().toISOString()
      };
  }

  // Prepare images for gallery
  const images = [product.image_url, product.image_url_2].filter((url): url is string => !!url);
  
  // If no images, provide a placeholder or empty array
  const galleryImages = images.length > 0 ? images : ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=1000&auto=format&fit=crop'];

  return (
    <div className="bg-[#FAF9F6] min-h-screen">
      <main className="container mx-auto px-6 py-12 lg:py-20">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-20">
          
          <ProductGallery images={galleryImages} productName={product.name} />

          <div className="flex flex-col justify-center">
            <div className="mb-6">
              <span className="inline-block border border-neutral-200 px-4 py-1.5 text-[10px] uppercase tracking-widest text-neutral-500 rounded-sm">
                {product.category}
              </span>
            </div>
            
            <h1 className="font-serif text-4xl tracking-tight text-black sm:text-5xl lg:text-5xl mb-6 leading-tight">
              {product.name}
            </h1>
            
            <div className="text-2xl font-medium text-black mb-10">
              {new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR' }).format(product.price)}
            </div>

            <p className="text-lg text-neutral-600 mb-12 leading-relaxed font-light">
              {product.description}
            </p>

            {/* Sizes / Colors could go here */}

            <AddToCartButton product={product} />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-12 mt-4 border-t border-neutral-200">
              <div className="flex flex-col items-center text-center gap-4">
                <div className="text-neutral-800">
                  <ShieldCheck className="h-6 w-6 stroke-[1.5]" />
                </div>
                <span className="text-[10px] text-neutral-500 uppercase tracking-widest max-w-[120px]">Autenticidade Garantida</span>
              </div>
              <div className="flex flex-col items-center text-center gap-4">
                 <div className="text-neutral-800">
                  <Truck className="h-6 w-6 stroke-[1.5]" />
                </div>
                <span className="text-[10px] text-neutral-500 uppercase tracking-widest max-w-[120px]">Frete Expresso Nacional</span>
              </div>
              <div className="flex flex-col items-center text-center gap-4">
                 <div className="text-neutral-800">
                  <RefreshCcw className="h-6 w-6 stroke-[1.5]" />
                </div>
                <span className="text-[10px] text-neutral-500 uppercase tracking-widest max-w-[120px]">Troca Simplificada</span>
              </div>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}
