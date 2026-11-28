import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath } from 'node:url'

const r = (p: string) => fileURLToPath(new URL(p, import.meta.url))
/* Por defecto la demo consume la librería desde su código fuente (HMR inmediato).
   Con NEBULA_DIST=1 consume el paquete construido (dist) para validar el empaquetado. */
const useDist = process.env.NEBULA_DIST === '1'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: [
      { find: '@', replacement: r('./src') },
      ...(useDist ? [] : [
        { find: '@nebula/ui/style.css', replacement: r('./empty.css') },
        { find: '@nebula/ui', replacement: r('../../packages/ui/src/index.ts') },
      ]),
    ],
  },
  server: { port: 5173 },
})
