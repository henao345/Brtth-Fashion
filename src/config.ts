export const CONFIG = {
  name: 'BRITH FASHION',
  logo: '${import.meta.env.BASE_URL}public/logo.jpeg', // coloca tu logo en public/logo.png
  whatsapp: '573213318647', // 57 + número, sin signos ni espacios
  instagram: 'https://instagram.com/brithfashion',
  facebook: 'https://facebook.com/brithfashion',
  tiktok: 'https://tiktok.com/@brithfashion',
  email: 'contacto@brithfashion.com',
  currency: 'COP',
}
export const cop = (n: number) =>
  new Intl.NumberFormat('es-CO', { style: 'currency', currency: CONFIG.currency, maximumFractionDigits: 0 }).format(n)
