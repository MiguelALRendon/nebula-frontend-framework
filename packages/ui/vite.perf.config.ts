import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath } from 'node:url'

export default defineConfig({
  plugins: [vue()],
  build: {
    lib: { entry: fileURLToPath(new URL('./src/index.ts', import.meta.url)), formats: ['es'], fileName: () => 'entry.js' },
    rollupOptions: { external: ['vue'] },
    cssCodeSplit: false,
    sourcemap: false,
    write: false,
    emptyOutDir: false,
    minify: true,
  },
})
