import { createClient } from '@/lib/supabase-server';
import { Plus, Edit2, AlertCircle } from 'lucide-react';
import { Product } from '@/types';
import Image from 'next/image';
import Link from 'next/link';
import DeleteProductButton from './DeleteProductButton';

export default async function AdminProductsPage({ 
  searchParams 
}: { 
  searchParams: Promise<{ [key: string]: string | string[] | undefined }> 
}) {
  const resolvedParams = await searchParams;
  const currentPage = parseInt((resolvedParams.page as string) || '1');
  const itemsPerPage = 50;
  
  const from = (currentPage - 1) * itemsPerPage;
  const to = from + itemsPerPage - 1;

  const supabase = await createClient();
  
  try {
    // Fetch products with pagination
    const { data, error, count } = await supabase
      .from('products')
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(from, to);

    if (error) {
      throw error;
    }

    const products = data || [];

    return (
      <div className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-gray-900">Produtos</h1>
            <p className="mt-2 text-sm text-gray-500">Gerencie o catálogo de produtos e estoque.</p>
          </div>
          <Link href="/admin/products/new" className="flex items-center gap-2 rounded-xl bg-black px-4 py-2 text-sm font-bold text-white transition-all hover:bg-gray-900 active:scale-95">
            <Plus className="h-4 w-4" />
            Novo Produto
          </Link>
        </div>

        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 text-sm text-left">
              <thead className="bg-gray-50 text-gray-500 uppercase font-black tracking-widest text-[10px]">
                <tr>
                  <th scope="col" className="px-6 py-4">Produto</th>
                  <th scope="col" className="px-6 py-4">SKU / Categoria</th>
                  <th scope="col" className="px-6 py-4">Preço Custo</th>
                  <th scope="col" className="px-6 py-4">Preço Venda</th>
                  <th scope="col" className="px-6 py-4">Lucro</th>
                  <th scope="col" className="px-6 py-4 text-center">Estoque</th>
                  <th scope="col" className="px-6 py-4 text-center">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 bg-white">
                {products.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-gray-500">
                      Nenhum produto cadastrado no banco de dados.
                    </td>
                  </tr>
                ) : (
                  products.map((product: Product) => {
                    const price = product.price || 0;
                    const costPrice = product.cost_price || 0;
                    const profit = price - costPrice;
                    const profitPercentage = costPrice > 0 ? (profit / costPrice) * 100 : 0;
                    
                    return (
                      <tr key={product.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-4">
                            <div className="h-12 w-10 flex-shrink-0 bg-gray-100 rounded-md overflow-hidden relative text-center flex items-center justify-center">
                               {product.image_url ? (
                                 <Image 
                                   src={product.image_url} 
                                   alt={product.name} 
                                   fill 
                                   sizes="40px"
                                   className="object-cover"
                                 />
                               ) : (
                                 <div className="text-[10px] text-gray-400">AG</div>
                               )}
                            </div>
                            <div className="font-bold text-gray-900 line-clamp-1 max-w-[300px]">{product.name}</div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-black font-extrabold text-lg tracking-wide">{product.sku}</div>
                          <div className="text-gray-500 text-xs mt-1 uppercase">{product.category}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-600">
                          {new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR' }).format(costPrice)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap font-bold text-black">
                          {new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR' }).format(price)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className={`font-bold ${profit > 0 ? 'text-green-600' : profit < 0 ? 'text-red-600' : 'text-gray-500'}`}>
                            {new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR' }).format(profit)}
                          </div>
                          {costPrice > 0 && (
                            <div className="text-[10px] text-neutral-400 font-medium">
                              ({profitPercentage.toFixed(1)}%)
                            </div>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-center font-bold text-gray-700">
                          {(product as Product & { stock?: number }).stock || 0}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-center text-gray-400">
                          <div className="flex items-center justify-center gap-2">
                            <Link href={`/admin/products/${product.id}/edit`} className="p-2 hover:bg-gray-100 rounded-md hover:text-black transition-colors" title="Editar">
                              <Edit2 className="h-4 w-4" />
                            </Link>
                            <DeleteProductButton id={product.id} />
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {count && count > itemsPerPage && (
          <div className="flex items-center justify-between border-t border-gray-200 bg-white px-4 py-3 sm:px-6 rounded-xl shadow-sm">
            <div className="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
              <div>
                <p className="text-sm text-gray-700">
                  Mostrando de <span className="font-medium">{from + 1}</span> a <span className="font-medium">{Math.min(to + 1, count)}</span> de{' '}
                  <span className="font-medium">{count}</span> resultados
                </p>
              </div>
              <div>
                <nav className="isolate inline-flex -space-x-px rounded-md shadow-sm" aria-label="Pagination">
                  <Link
                    href={`/admin/products?page=${Math.max(1, currentPage - 1)}`}
                    className={`relative inline-flex items-center rounded-l-md px-2 py-2 text-gray-400 ring-1 ring-inset ring-gray-300 hover:bg-gray-50 focus:z-20 focus:outline-offset-0 ${currentPage === 1 ? 'pointer-events-none opacity-50' : ''}`}
                  >
                    <span className="sr-only">Anterior</span>
                    <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                      <path fillRule="evenodd" d="M12.79 5.23a.75.75 0 01-.02 1.06L8.832 10l3.938 3.71a.75.75 0 11-1.04 1.08l-4.5-4.25a.75.75 0 010-1.08l4.5-4.25a.75.75 0 011.06.02z" clipRule="evenodd" />
                    </svg>
                  </Link>
                  <span className="relative inline-flex items-center px-4 py-2 text-sm font-semibold text-gray-900 ring-1 ring-inset ring-gray-300 focus:outline-offset-0">
                    Página {currentPage} de {Math.ceil(count / itemsPerPage)}
                  </span>
                  <Link
                    href={`/admin/products?page=${Math.min(Math.ceil(count / itemsPerPage), currentPage + 1)}`}
                    className={`relative inline-flex items-center rounded-r-md px-2 py-2 text-gray-400 ring-1 ring-inset ring-gray-300 hover:bg-gray-50 focus:z-20 focus:outline-offset-0 ${currentPage >= Math.ceil(count / itemsPerPage) ? 'pointer-events-none opacity-50' : ''}`}
                  >
                    <span className="sr-only">Próxima</span>
                    <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                      <path fillRule="evenodd" d="M7.21 14.77a.75.75 0 01.02-1.06L11.168 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z" clipRule="evenodd" />
                    </svg>
                  </Link>
                </nav>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  } catch (err: unknown) {
    const errorMessage = err instanceof Error ? err.message : 'Erro desconhecido';
    return (
      <div className="flex flex-col items-center justify-center py-20 bg-white rounded-xl border border-red-100 px-6 text-center">
        <AlertCircle className="h-12 w-12 text-red-500 mb-4" />
        <h2 className="text-xl font-bold text-gray-900">Erro ao carregar produtos</h2>
        <p className="mt-2 text-gray-600 max-w-md">
          Houve um problema ao conectar com o banco de dados. Por favor, tente recarregar a página.
        </p>
        <code className="mt-4 p-2 bg-gray-50 rounded text-xs text-red-600 block text-left">
          {errorMessage}
        </code>
      </div>
    );
  }
}
