import { supabase } from '@/lib/supabase';
import ProductGrid from '@/components/storefront/ProductGrid';
import FilterSidebar from '@/components/storefront/FilterSidebar';
import { Product } from '@/types';

interface ProductsPageProps {
  searchParams: Promise<{ category?: string; maxPrice?: string }>;
}

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const { category, maxPrice } = await searchParams;

  let products: Product[] | null = null;
  
  try {
    let query = supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });

    if (category) {
      query = query.eq('category', category);
    }
    
    if (maxPrice) {
      query = query.lte('price', Number(maxPrice));
    }

    const { data, error } = await query;
    if (error) throw error;
    products = data;
  } catch (error) {
    console.error('Supabase fetch failed, using fallback data:', error);
  }

  // Placeholder data if DB is empty for initial preview
  const displayProducts: Product[] = products?.length ? products : [
    { id: '1', name: 'Draft Product 1', price: 199.90, category: 'Roupas', sku: 'D1', description: 'Premium quality apparel from Antigravity Collection.', created_at: new Date().toISOString() },
    { id: '2', name: 'Draft Product 2', price: 450.00, category: 'Calçados', sku: 'D2', description: 'Next-gen footwear for urban exploration.', created_at: new Date().toISOString() },
    { id: '3', name: 'Draft Product 3', price: 1200.00, category: 'Eletrônicos', sku: 'D3', description: 'Cutting-edge tech accessories.', created_at: new Date().toISOString() },
    { id: '4', name: 'Draft Product 4', price: 89.00, category: 'Acessórios', sku: 'D4', description: 'Minimalist essentials for daily use.', created_at: new Date().toISOString() },
    { id: '5', name: 'Draft Product 5', price: 299.00, category: 'Decoração', sku: 'D5', description: 'Elevate your space with our curated decor.', created_at: new Date().toISOString() },
  ];

  return (
    <div className="min-h-screen bg-[#FAF9F6]">
      <main className="container mx-auto px-6 py-16">
        <div className="flex flex-col gap-12">
          <div className="space-y-4">
            <h1 className="font-serif text-4xl tracking-tight text-black sm:text-5xl lg:text-6xl">
              Coleção <span className="text-neutral-400 italic">Essentia</span>
            </h1>
            <p className="max-w-xl text-lg text-neutral-500 font-light">
              Elevando a feminilidade com cortes precisos, tecidos nobres e uma estética atemporal.
            </p>
          </div>

          <div className="flex flex-col gap-12 lg:flex-row">
            <FilterSidebar />
            <div className="flex-1">
              <ProductGrid products={displayProducts} />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
