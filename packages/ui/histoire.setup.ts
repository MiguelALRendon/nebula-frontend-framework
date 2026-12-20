import '@miguelalrendon/tokens/index.css'

const root = document.documentElement
root.dataset.theme ??= 'light'
root.dataset.density ??= 'comfortable'

export function setupVue3(): void {}
