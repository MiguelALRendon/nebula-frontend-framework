---
id: skill-use-nebula
title: Usar Nébula en una aplicación Vue
type: to-skill
status: current
source: both
last_verified: 2026-11-28
symbols: [NebulaUI, NebulaProvider, @nebula/tokens, @nebula/ui/style.css]
related: [ref-ui-components, ref-ui-services, ref-design-tokens]
---

# Usar Nébula en una aplicación Vue

Requisitos: Vue ≥ 3.5, `@nebula/tokens` y `@nebula/ui`.

1. En `main.ts`:

```ts
import { createApp } from 'vue'
import { NebulaUI } from '@nebula/ui'
import '@nebula/tokens'
import '@nebula/ui/style.css'
import App from './App.vue'

createApp(App).use(NebulaUI, { theme: { storageKey: 'mi-app' } }).mount('#app')
```

2. En el componente raíz, envuelve la aplicación una sola vez con `NebulaProvider`:

```vue
<NebulaProvider>
  <NebulaButton icon="plus" @click="notify('success', 'Listo', 'Se guardó')">Guardar</NebulaButton>
</NebulaProvider>
```

3. Importa solo lo que uses: `import { NebulaButton, NebulaField, notify } from '@nebula/ui'`.

Resultado: componentes con tokens aplicados, tema claro/oscuro, y menús, notificaciones y tooltips funcionando. Estilos globales y clases de composición: @docs/catalog/design-tokens.md.
