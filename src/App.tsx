import { useEffect, useMemo, useState } from 'react'
import { ShoppingBag, Search, Plus, Minus, Trash2, X, MessageCircle } from 'lucide-react'
import { CONFIG, cop } from './config'
import type { Product, Category, CartLine } from './types'
import { loadCatalog } from './lib/api'
import { orderUrl } from './whatsapp'
import Admin from './Admin'

export default function App() {
  const [hash, setHash] = useState(location.hash)
  useEffect(() => { const f = () => setHash(location.hash); addEventListener('hashchange', f); return () => removeEventListener('hashchange', f) }, [])
  return hash.startsWith('#/admin') ? <Admin /> : <Store />
}

function Card({ p, onView, onAdd }: { p: Product; onView: () => void; onAdd: () => void }) {
  const promo = p.previous_price && p.previous_price > p.price
  return (
    <article className="card">
      <div className="ph">{p.image_url && <img src={p.image_url} alt={p.name} loading="lazy" />}
        {(promo || p.is_featured) && <span className="tag">{promo ? 'Promoción' : 'Destacado'}</span>}</div>
      <h3>{p.name}</h3>
      <p className="price">{cop(p.price)} {promo && <s>{cop(p.previous_price!)}</s>}</p>
      <div className="row"><button className="ghost" onClick={onView}>Ver detalles</button><button className="btn" onClick={onAdd}>Agregar al carrito</button></div>
    </article>
  )
}

function Store() {
  const [cats, setCats] = useState<Category[]>([]); const [prods, setProds] = useState<Product[]>([])
  const [loading, setLoading] = useState(true); const [err, setErr] = useState('')
  const [cat, setCat] = useState(''); const [q, setQ] = useState(''); const [sort, setSort] = useState('')
  const [detail, setDetail] = useState<Product | null>(null); const [open, setOpen] = useState(false)
  const [name, setName] = useState(''); const [info, setInfo] = useState(''); const [msg, setMsg] = useState('')
  const [cart, setCart] = useState<CartLine[]>(() => { try { return JSON.parse(localStorage.getItem('brith-cart') || '[]') } catch { return [] } })
  useEffect(() => { localStorage.setItem('brith-cart', JSON.stringify(cart)) }, [cart])
  useEffect(() => { loadCatalog().then(([c, p]) => { setCats(c); setProds(p) }).catch(e => setErr(e.message)).finally(() => setLoading(false)) }, [])

  const list = useMemo(() => {
    let l = prods.filter(p => (!cat || p.category_id === cat) && p.name.toLowerCase().includes(q.toLowerCase()))
    if (sort) l = [...l].sort((a, b) => sort === 'asc' ? a.price - b.price : b.price - a.price)
    return l
  }, [prods, cat, q, sort])
  const total = cart.reduce((s, l) => s + l.price * l.qty, 0), count = cart.reduce((s, l) => s + l.qty, 0)
  const add = (p: Product) => { setMsg(`${p.name} agregado al carrito`); setTimeout(() => setMsg(''), 1800)
    setCart(c => c.some(l => l.id === p.id) ? c.map(l => l.id === p.id ? { ...l, qty: l.qty + 1 } : l) : [...c, { id: p.id, name: p.name, price: p.price, image: p.image_url, qty: 1 }]) }
  const qty = (id: string, d: number) => setCart(c => c.map(l => l.id === id ? { ...l, qty: l.qty + d } : l).filter(l => l.qty > 0))
  const checkout = () => {
    if (!cart.length) return setMsg('Tu carrito está vacío')
    if (name.trim().length < 3) return setMsg('Escribe tu nombre completo para continuar')
    window.open(orderUrl(name.trim(), info.trim(), cart), '_blank')
  }
  const featured = prods.filter(p => p.is_featured)

  return (<>
    <header className="top"><a href="#" className="brand"><img src={import.meta.env.BASE_URL + CONFIG.logo} alt="" onError={e => (e.currentTarget.style.display = 'none')} />{CONFIG.name}</a>
      <nav><a href="#catalogo">Catálogo</a><a href="#destacados">Destacados</a><a href="#contacto">Contacto</a></nav>
      <button className="cartbtn" aria-label="Abrir carrito" onClick={() => setOpen(true)}><ShoppingBag size={22} />{count > 0 && <b>{count}</b>}</button></header>
    <section className="hero"><h1>Moda que se siente como tú</h1><p>Prendas y accesorios elegidos con cariño. Arma tu pedido y envíalo directo por WhatsApp.</p><a className="btn big" href="#catalogo">Explorar el catálogo</a></section>
    {featured.length > 0 && <section id="destacados" className="sec"><h2>Destacados</h2><div className="grid">{featured.map(p => <Card key={p.id} p={p} onView={() => setDetail(p)} onAdd={() => add(p)} />)}</div></section>}
    <section id="catalogo" className="sec"><h2>Catálogo</h2>
      <div className="chips"><button className={!cat ? 'on' : ''} onClick={() => setCat('')}>Todo</button>{cats.map(c => <button key={c.id} className={cat === c.id ? 'on' : ''} onClick={() => setCat(c.id)}>{c.name}</button>)}</div>
      <div className="tools"><label className="search"><Search size={16} /><input placeholder="Buscar por nombre" value={q} onChange={e => setQ(e.target.value)} /></label>
        <select value={sort} onChange={e => setSort(e.target.value)}><option value="">Ordenar por precio</option><option value="asc">Menor a mayor</option><option value="desc">Mayor a menor</option></select></div>
      {loading ? <p className="empty">Cargando productos…</p> : err ? <p className="empty err">No pudimos cargar el catálogo: {err}</p>
        : list.length === 0 ? <p className="empty">No encontramos productos con esa búsqueda. Prueba otra categoría o palabra.</p>
        : <div className="grid">{list.map(p => <Card key={p.id} p={p} onView={() => setDetail(p)} onAdd={() => add(p)} />)}</div>}
    </section>
    <footer id="contacto"><b>{CONFIG.name}</b><span>{CONFIG.email}</span>
      <span><a href={CONFIG.instagram}>Instagram</a> · <a href={CONFIG.facebook}>Facebook</a> · <a href={CONFIG.tiktok}>TikTok</a></span></footer>
    <a className="wa" aria-label="Escribir por WhatsApp" href={`https://wa.me/${CONFIG.whatsapp}`} target="_blank"><MessageCircle /></a>
    {msg && <div className="toast" role="status">{msg}</div>}
    {detail && <div className="modal" onClick={() => setDetail(null)}><div className="box" onClick={e => e.stopPropagation()}>
      <button className="x" aria-label="Cerrar" onClick={() => setDetail(null)}><X /></button>
      {detail.image_url && <img src={detail.image_url} alt={detail.name} />}<h2>{detail.name}</h2><p className="price">{cop(detail.price)}</p>
      <p>{detail.description}</p><button className="btn" onClick={() => { add(detail); setDetail(null) }}>Agregar al carrito</button></div></div>}
    {open && <aside className="drawer"><div className="dh"><h2>Tu carrito ({count})</h2><button className="x" aria-label="Cerrar carrito" onClick={() => setOpen(false)}><X /></button></div>
      {cart.length === 0 ? <p className="empty">Aún no agregas productos. Explora el catálogo y elige tus favoritos.</p> : <>
        <ul>{cart.map(l => <li key={l.id}>{l.image && <img src={l.image} alt="" />}<div><b>{l.name}</b><small>{cop(l.price)} c/u · Subtotal {cop(l.price * l.qty)}</small>
          <div className="qty"><button aria-label="Quitar uno" onClick={() => qty(l.id, -1)}><Minus size={14} /></button>{l.qty}<button aria-label="Agregar uno" onClick={() => qty(l.id, 1)}><Plus size={14} /></button>
            <button aria-label="Eliminar" onClick={() => qty(l.id, -l.qty)}><Trash2 size={14} /></button></div></div></li>)}</ul>
        <div className="tot"><span>Total</span><b>{cop(total)}</b></div>
        <input placeholder="Nombre completo *" value={name} onChange={e => setName(e.target.value)} />
        <textarea placeholder="Dirección o información de entrega (opcional)" value={info} onChange={e => setInfo(e.target.value)} />
        <button className="btn big wide" onClick={checkout}>FINALIZAR PEDIDO POR WHATSAPP</button></>}</aside>}
  </>)
}
