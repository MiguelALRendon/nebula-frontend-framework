import type { App } from 'vue'
import { vTooltip } from './utils/tooltip'
import { vCtx } from './utils/ctx'
import { initTheme, type ThemeOptions } from './stores/theme'
import { initDensity, type DensityOptions } from './stores/density'
import { setLocale, type NebulaLocale } from './utils/i18n'
import { setRegion } from './utils/region'
import './utils/pointer'

/** `app.use(NebulaUI, { theme: { storageKey: 'mi-app' } })` registra las directivas `v-tooltip` y `v-ctx` e inicializa tema y densidad. */
export const NebulaUI = {
  install(app: App, options: { theme?: ThemeOptions; density?: DensityOptions; locale?: NebulaLocale; region?: string } = {}) {
    app.directive('tooltip', vTooltip).directive('ctx', vCtx)
    initTheme(options.theme)
    initDensity(options.density)
    if (options.locale !== undefined) setLocale(options.locale)
    if (options.region !== undefined) setRegion(options.region)
  },
}
