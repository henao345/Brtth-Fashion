import { CONFIG, cop } from './config'
import type { CartLine } from './types'
export function orderUrl(name: string, info: string, lines: CartLine[]) {
  const total = lines.reduce((s, l) => s + l.price * l.qty, 0)
  const items = lines.map(l => `- ${l.name}\n- Cantidad: ${l.qty}\n- Precio unitario: ${cop(l.price)}\n- Subtotal: ${cop(l.price * l.qty)}`).join('\n\n')
  const msg = `¡Hola! Bienvenido/a a ${CONFIG.name}.\n\nQuiero realizar el siguiente pedido:\n\nNombre: ${name}\n\nPRODUCTOS:\n\n${items}\n\nTOTAL DEL PEDIDO: ${cop(total)}\n\nInformación adicional: ${info || 'Ninguna'}\n\nQuedo pendiente de la confirmación. ¡Muchas gracias!`
  return `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(msg)}`
}
