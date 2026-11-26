export type Category = { id: string; name: string; description?: string | null; image_url?: string | null }
export type Product = { id: string; name: string; description: string | null; price: number; previous_price: number | null;
  image_url: string | null; category_id: string; is_active: boolean; is_featured: boolean }
export type CartLine = { id: string; name: string; price: number; image: string | null; qty: number }
