import type { App } from 'vue'
import { vTooltip } from './utils/tooltip'
import { vCtx } from './utils/ctx'
import { initTheme, type ThemeOptions } from './stores/theme'
import './utils/pointer'

/** `app.use(NebulaUI, { theme: { storageKey: 'mi-app' } })` registra las directivas `v-tooltip` y `v-ctx` e inicializa el tema. */
export const NebulaUI = {
  install(app: App, options: { theme?: ThemeOptions } = {}) {
    app.directive('tooltip', vTooltip).directive('ctx', vCtx)
    initTheme(options.theme)
  },
}
