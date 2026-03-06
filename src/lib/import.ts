import { supabase } from '@/lib/supabase';
import Papa from 'papaparse';

interface CSVRow {
  sku: string;
  name: string;
  price: string;
  category: string;
  attribute_name: string;
  attribute_value: string;
  stock_quantity: string;
}

export async function importInventoryFromCSV(file: File) {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: async (results) => {
        const { data } = results;
        
        try {
          for (const row of data as CSVRow[]) {
            const { sku, name, price, category, attribute_name, attribute_value, stock_quantity } = row;

            // 1. Upsert Product
            const { data: product, error: pError } = await supabase
              .from('products')
              .upsert({ 
                sku, 
                name, 
                price: parseFloat(price), 
                category 
              }, { onConflict: 'sku' })
              .select()
              .single();

            if (pError) throw pError;

            // 2. Upsert Variant
            if (product && attribute_name && attribute_value) {
              const { error: vError } = await supabase
                .from('product_variants')
                .upsert({
                  product_id: product.id,
                  attribute_name,
                  attribute_value,
                  stock_quantity: parseInt(stock_quantity) || 0
                }, { onConflict: 'product_id,attribute_name,attribute_value' }); // Note: need composite unique constraint for this

              if (vError) throw vError;
            }
          }
          resolve({ success: true, count: data.length });
        } catch (error: any) {
          console.error('Import Error:', error);
          reject(error);
        }
      },
      error: (error) => reject(error),
    });
  });
}
