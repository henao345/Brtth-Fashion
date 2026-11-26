# BRITH FASHION — tienda con carrito y pedidos por WhatsApp
React + Vite + TypeScript + Supabase + Lucide. Sin Supabase configurado, la tienda funciona con productos de demostración.

## 1. Local
`npm install` → copia `.env.example` a `.env` y completa → `npm run dev`.
Edita `src/config.ts` (número de WhatsApp con 57, redes, correo) y pon tu logo en `public/logo.png`.

## 2. Supabase (hazlo en supabase.com)
1. Crea un proyecto. En **SQL Editor** pega y ejecuta `supabase/schema.sql` (tablas, RLS y bucket `images`).
2. **Authentication → Users → Add user**: crea la cuenta de la administradora (correo y contraseña). Desactiva el registro público en **Authentication → Sign In / Providers → Allow new users to sign up**.
3. En el SQL Editor ejecuta: `insert into admins(user_id) select id from auth.users where email='CORREO_ADMIN';`
4. **Project Settings → API**: copia la *Project URL* y la clave *anon public* a `.env`. Nunca uses la `service_role` en el frontend.
5. Entra a `/#/admin`, crea categorías y productos.

## 3. GitHub Pages
1. Sube el proyecto a un repositorio (rama `main`).
2. **Settings → Secrets and variables → Actions**: agrega `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`.
3. **Settings → Pages → Source: GitHub Actions**. Cada push publica en `https://USUARIO.github.io/REPO/`.
El panel está en `.../#/admin`. Usa rutas con `#` para evitar errores 404 en GitHub Pages.
