import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath } from 'node:url'

const r = (p: string) => fileURLToPath(new URL(p, import.meta.url))
const useDist = process.env.NEBULA_DIST === '1'

export default defineConfig({
  plugins: [vue()],
  cacheDir: process.env.NEBULA_E2E === '1' ? 'node_modules/.vite-e2e' : 'node_modules/.vite',
  resolve: {
    alias: [
      { find: '@', replacement: r('./src') },
      ...(useDist
        ? []
        : [
            { find: '@nebula/ui/style.css', replacement: r('./empty.css') },
            { find: '@nebula/ui/document-viewer', replacement: r('../../packages/ui/src/entries/document-viewer.ts') },
            { find: '@nebula/ui/gantt-chart', replacement: r('../../packages/ui/src/entries/gantt-chart.ts') },
            { find: '@nebula/ui/resource-scheduler', replacement: r('../../packages/ui/src/entries/resource-scheduler.ts') },
            { find: '@nebula/ui/org-chart', replacement: r('../../packages/ui/src/entries/org-chart.ts') },
            { find: '@nebula/ui/rich-text-editor', replacement: r('../../packages/ui/src/entries/rich-text-editor.ts') },
            { find: '@nebula/ui/flow-editor', replacement: r('../../packages/ui/src/entries/flow-editor.ts') },
            { find: '@nebula/ui', replacement: r('../../packages/ui/src/index.ts') },
          ]),
    ],
  },
  server: { port: 5173 },
})
