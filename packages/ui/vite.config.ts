import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath } from 'node:url'

export default defineConfig({
  plugins: [vue()],
  build: {
    lib: { entry: fileURLToPath(new URL('./src/index.ts', import.meta.url)), formats: ['es'], fileName: () => 'nebula-ui.js', cssFileName: 'style' },
    rollupOptions: { external: ['vue', 'lucide-vue-next', /^lucide-vue-next\//] },
    cssCodeSplit: false,
    sourcemap: true,
  },
})
