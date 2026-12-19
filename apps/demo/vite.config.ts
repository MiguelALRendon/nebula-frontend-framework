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
            { find: '@nebulafrw/ui/style.css', replacement: r('./empty.css') },
            { find: '@nebulafrw/ui/document-viewer', replacement: r('../../packages/ui/src/entries/document-viewer.ts') },
            { find: '@nebulafrw/ui/gantt-chart', replacement: r('../../packages/ui/src/entries/gantt-chart.ts') },
            { find: '@nebulafrw/ui/resource-scheduler', replacement: r('../../packages/ui/src/entries/resource-scheduler.ts') },
            { find: '@nebulafrw/ui/org-chart', replacement: r('../../packages/ui/src/entries/org-chart.ts') },
            { find: '@nebulafrw/ui/rich-text-editor', replacement: r('../../packages/ui/src/entries/rich-text-editor.ts') },
            { find: '@nebulafrw/ui/flow-editor', replacement: r('../../packages/ui/src/entries/flow-editor.ts') },
            { find: '@nebulafrw/ui/nebula-virtual-table', replacement: r('../../packages/ui/src/entries/nebula-virtual-table.ts') },
            { find: '@nebulafrw/ui/nebula-pivot-table', replacement: r('../../packages/ui/src/entries/nebula-pivot-table.ts') },
            { find: '@nebulafrw/ui/nebula-editable-line-grid', replacement: r('../../packages/ui/src/entries/nebula-editable-line-grid.ts') },
            { find: '@nebulafrw/ui/nebula-widget-board', replacement: r('../../packages/ui/src/entries/nebula-widget-board.ts') },
            { find: '@nebulafrw/ui/nebula-command-palette', replacement: r('../../packages/ui/src/entries/nebula-command-palette.ts') },
            { find: '@nebulafrw/ui', replacement: r('../../packages/ui/src/index.ts') },
          ]),
    ],
  },
  server: { port: 5173 },
})
