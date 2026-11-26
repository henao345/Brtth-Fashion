import { supabase } from './supabase'
import type { Category, Product } from '../types'
const img = (s: string) => `https://picsum.photos/seed/${s}/600/800`
const DEMO_CATS: Category[] = [{ id: 'c1', name: 'Vestidos' }, { id: 'c2', name: 'Blusas' }, { id: 'c3', name: 'Accesorios' }]
const mk = (i: number, name: string, price: number, cat: string, prev: number | null = null, f = false): Product =>
  ({ id: 'p' + i, name, description: 'Producto de demostración.', price, previous_price: prev, image_url: img('brith' + i), category_id: cat, is_active: true, is_featured: f })
const DEMO_PRODS: Product[] = [mk(1, 'Vestido floral rosa', 129900, 'c1', 159900, true), mk(2, 'Vestido negro satinado', 149900, 'c1'),
  mk(3, 'Blusa blanca con lazo', 69900, 'c2', null, true), mk(4, 'Blusa rosa pastel', 59900, 'c2'), mk(5, 'Collar perlas fucsia', 29900, 'c3', 39900), mk(6, 'Bolso mini negro', 89900, 'c3', null, true)]
export async function loadCatalog(): Promise<[Category[], Product[]]> {
  if (!supabase) return [DEMO_CATS, DEMO_PRODS]
  const [c, p] = await Promise.all([supabase.from('categories').select('*').order('name'), supabase.from('products').select('*').eq('is_active', true).order('created_at', { ascending: false })])
  if (c.error) throw c.error
  if (p.error) throw p.error
  return [c.data as Category[], p.data as Product[]]
}
