---
id: skill-use-nebula
title: Usar Nébula en una aplicación Vue
type: to-skill
status: current
source: both
last_verified: 2026-12-19
symbols: [NebulaUI, NebulaProvider, @nebulafrw/tokens, @nebulafrw/ui/style.css]
related: [ref-ui-components, ref-ui-services, ref-design-tokens]
---

# Usar Nébula en una aplicación Vue

Requisitos: Vue ≥ 3.5 y un empaquetador (Vite o similar). Esta guía no supone ningún otro framework ni una aplicación concreta.

```bash
npm install @nebulafrw/ui @nebulafrw/tokens vue
```

1. En `main.ts`:

```ts
import { createApp } from 'vue'
import { NebulaUI } from '@nebulafrw/ui'
import '@nebulafrw/tokens'
import '@nebulafrw/ui/style.css'
import App from './App.vue'

createApp(App).use(NebulaUI, { theme: { storageKey: 'mi-app' } }).mount('#app')
```

2. En el componente raíz, envuelve la aplicación una sola vez con `NebulaProvider`:

```vue
<NebulaProvider>
  <NebulaButton icon="plus" @click="notify('success', 'Listo', 'Se guardó')">Guardar</NebulaButton>
</NebulaProvider>
```

3. Importa solo lo que uses: `import { NebulaButton, NebulaField, notify } from '@nebulafrw/ui'`.

Resultado: componentes con tokens aplicados, tema claro/oscuro, y menús, notificaciones y tooltips funcionando. Estilos globales y clases de composición: [catálogo de tokens](../catalog/design-tokens.md).

4. Las piezas con bibliotecas pesadas (Gantt, editor de texto, editor de flujos, visor PDF…) se importan desde su subruta, por ejemplo `import { NebulaGanttChart } from '@nebulafrw/ui/gantt-chart'`, y cargan su biblioteca solo al usarse. La lista está en el README del paquete.

Siguientes pasos: [primeros pasos](../human-explanations/primeros-pasos-con-nebula.md), [tema, densidad y movimiento](customize-theme-and-motion.md) y [armar un componente](armar-un-componente.md).
