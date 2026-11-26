import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
// base './' + rutas con # evitan errores de rutas en GitHub Pages
export default defineConfig({ base: './', plugins: [react()] })
