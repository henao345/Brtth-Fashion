import { useEffect, useState, FormEvent } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from './lib/supabase'
import { cop } from './config'
import type { Product, Category } from './types'

const empty = { name: '', description: '', price: '', previous_price: '', category_id: '', is_active: true, is_featured: false }

export default function Admin() {
  const [session, setSession] = useState<Session | null>(null); const [ready, setReady] = useState(false)
  const [email, setEmail] = useState(''); const [pass, setPass] = useState(''); const [msg, setMsg] = useState('')
  const [prods, setProds] = useState<Product[]>([]); const [cats, setCats] = useState<Category[]>([])
  const [f, setF] = useState(empty); const [editId, setEditId] = useState<string | null>(null); const [file, setFile] = useState<File | null>(null)
  const [catName, setCatName] = useState(''); const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!supabase) return setReady(true)
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); setReady(true) })
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])
  const load = async () => {
    if (!supabase) return
    const [p, c] = await Promise.all([supabase.from('products').select('*').order('created_at', { ascending: false }), supabase.from('categories').select('*').order('name')])
    if (p.error || c.error) return setMsg((p.error || c.error)!.message)
    setProds(p.data as Product[]); setCats(c.data as Category[])
  }
  useEffect(() => { if (session) load() }, [session])

  if (!ready) return <p className="empty">Cargando…</p>
  if (!supabase) return <p className="empty err">Falta configurar Supabase (ver README). <a href="#">Volver a la tienda</a></p>
  if (!session) return (
    <form className="login" onSubmit={async (e: FormEvent) => { e.preventDefault(); const { error } = await supabase!.auth.signInWithPassword({ email, password: pass }); setMsg(error ? 'Correo o contraseña incorrectos' : '') }}>
      <h2>Acceso administrativo</h2><input type="email" required placeholder="Correo" value={email} onChange={e => setEmail(e.target.value)} />
      <input type="password" required placeholder="Contraseña" value={pass} onChange={e => setPass(e.target.value)} /><button className="btn big">Ingresar</button>
      {msg && <p className="err">{msg}</p>}<a href="#">Volver a la tienda</a></form>)

  const save = async (e: FormEvent) => {
    e.preventDefault(); const price = Number(f.price)
    if (f.name.trim().length < 2 || !(price >= 0) || !f.category_id) return setMsg('Completa nombre, precio válido y categoría')
    setBusy(true); let image_url: string | undefined
    if (file) {
      const path = `${Date.now()}-${file.name.replace(/[^\w.]/g, '_')}`
      const up = await supabase!.storage.from('images').upload(path, file)
      if (up.error) { setBusy(false); return setMsg('No se pudo subir la imagen: ' + up.error.message) }
      image_url = supabase!.storage.from('images').getPublicUrl(path).data.publicUrl
    }
    const row = { name: f.name.trim(), description: f.description, price, previous_price: f.previous_price ? Number(f.previous_price) : null,
      category_id: f.category_id, is_active: f.is_active, is_featured: f.is_featured, updated_at: new Date().toISOString(), ...(image_url ? { image_url } : {}) }
    const { error } = editId ? await supabase!.from('products').update(row).eq('id', editId) : await supabase!.from('products').insert(row)
    setBusy(false); if (error) return setMsg('Sin permiso o error: ' + error.message)
    setMsg(editId ? 'Producto actualizado' : 'Producto creado'); setF(empty); setEditId(null); setFile(null); load()
  }
  const del = async (p: Product) => { if (!confirm(`¿Eliminar "${p.name}"?`)) return
    const { error } = await supabase!.from('products').delete().eq('id', p.id); setMsg(error ? error.message : 'Producto eliminado'); load() }
  const addCat = async () => { if (!catName.trim()) return
    const { error } = await supabase!.from('categories').insert({ name: catName.trim() }); setMsg(error ? error.message : 'Categoría creada'); setCatName(''); load() }
  const delCat = async (c: Category) => {
    if (prods.some(p => p.category_id === c.id)) return setMsg('Esta categoría tiene productos. Muévelos antes de eliminarla.')
    if (!confirm(`¿Eliminar la categoría "${c.name}"?`)) return
    const { error } = await supabase!.from('categories').delete().eq('id', c.id); setMsg(error ? error.message : 'Categoría eliminada'); load() }

  return (<main className="admin">
    <div className="dh"><h2>Panel de BRITH FASHION</h2><span><a href="#">Ver tienda</a> · <button className="ghost" onClick={() => supabase!.auth.signOut()}>Salir</button></span></div>
    {msg && <div className="toast" role="status" onClick={() => setMsg('')}>{msg}</div>}
    <div className="stats"><div><b>{prods.length}</b>Productos</div><div><b>{cats.length}</b>Categorías</div>
      <div><b>{prods.filter(p => p.is_active).length}</b>Activos</div><div><b>{prods.filter(p => !p.is_active).length}</b>Inactivos</div></div>
    <form className="pform" onSubmit={save}><h3>{editId ? 'Editar producto' : 'Nuevo producto'}</h3>
      <input placeholder="Nombre" value={f.name} onChange={e => setF({ ...f, name: e.target.value })} />
      <textarea placeholder="Descripción" value={f.description} onChange={e => setF({ ...f, description: e.target.value })} />
      <input type="number" min="0" placeholder="Precio (COP)" value={f.price} onChange={e => setF({ ...f, price: e.target.value })} />
      <input type="number" min="0" placeholder="Precio anterior (opcional)" value={f.previous_price} onChange={e => setF({ ...f, previous_price: e.target.value })} />
      <select value={f.category_id} onChange={e => setF({ ...f, category_id: e.target.value })}><option value="">Categoría</option>{cats.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
      <input type="file" accept="image/*" onChange={e => setFile(e.target.files?.[0] || null)} />
      <label><input type="checkbox" checked={f.is_active} onChange={e => setF({ ...f, is_active: e.target.checked })} /> Activo</label>
      <label><input type="checkbox" checked={f.is_featured} onChange={e => setF({ ...f, is_featured: e.target.checked })} /> Destacado</label>
      <button className="btn" disabled={busy}>{busy ? 'Guardando…' : 'Guardar cambios'}</button>
      {editId && <button type="button" className="ghost" onClick={() => { setEditId(null); setF(empty) }}>Cancelar edición</button>}</form>
    <h3>Productos</h3>{prods.length === 0 ? <p className="empty">Aún no hay productos. Crea el primero con el formulario.</p> :
      <ul className="plist">{prods.map(p => <li key={p.id}><span>{p.name} · {cop(p.price)} {!p.is_active && <em>(inactivo)</em>}</span>
        <span><button className="ghost" onClick={() => { setEditId(p.id); setFile(null); setF({ name: p.name, description: p.description || '', price: String(p.price),
          previous_price: p.previous_price ? String(p.previous_price) : '', category_id: p.category_id, is_active: p.is_active, is_featured: p.is_featured }); scrollTo(0, 0) }}>Editar</button>
          <button className="ghost" onClick={() => del(p)}>Eliminar</button></span></li>)}</ul>}
    <h3>Categorías</h3><div className="row"><input placeholder="Nueva categoría" value={catName} onChange={e => setCatName(e.target.value)} /><button className="btn" onClick={addCat}>Crear</button></div>
    <ul className="plist">{cats.map(c => <li key={c.id}><span>{c.name}</span><button className="ghost" onClick={() => delCat(c)}>Eliminar</button></li>)}</ul>
  </main>)
}
