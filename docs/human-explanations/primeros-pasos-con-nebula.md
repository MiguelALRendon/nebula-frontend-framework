---
id: human-primeros-pasos
title: Primeros pasos con Nébula
type: human-explanation
status: current
source: both
last_verified: 2026-12-19
symbols: [NebulaUI, NebulaProvider, NebulaButton, notify, theme, density]
related: [skill-use-nebula, skill-theme-motion, skill-register-icons, skill-armar-un-componente]
---

# Primeros pasos con Nébula

Objetivo: partir de una carpeta vacía y terminar con una página Vue que usa botones, un campo, avisos, tema claro y oscuro y modo compacto. No hace falta conocer ningún otro proyecto: solo Node 22 y npm.

## 1. Crear la aplicación e instalar

```bash
npm create vite@latest mi-app -- --template vue-ts
cd mi-app
npm install
```

Los paquetes se publican en GitHub Packages, no en npm público. Antes de instalar, configurar el registro del scope y un token de lectura en el `.npmrc` del proyecto (o del usuario):

```ini
@miguelalrendon:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${GITHUB_PACKAGES_TOKEN}
```

`GITHUB_PACKAGES_TOKEN` es un token personal clásico con el permiso `read:packages` (GitHub, Settings, Developer settings, Personal access tokens, Tokens (classic), Generate new token). Se define como variable de entorno; no se escribe el valor en el repositorio. En CI de GitHub se puede usar `GITHUB_TOKEN` con `packages: read`.

Después, instalar los paquetes:

```bash
npm install @miguelalrendon/ui @miguelalrendon/tokens
```

## 2. Conectar estilos y plugin

En `src/main.ts`:

```ts
import { createApp } from 'vue'
import { NebulaUI } from '@miguelalrendon/ui'
import '@miguelalrendon/tokens'
import '@miguelalrendon/ui/style.css'
import App from './App.vue'

createApp(App).use(NebulaUI, { theme: { storageKey: 'mi-app' } }).mount('#app')
```

## 3. Escribir la primera pantalla

En `src/App.vue`:

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { NebulaProvider, NebulaCard, NebulaField, NebulaButton, notify, toggleTheme, density } from '@miguelalrendon/ui'

const nombre = ref('')
</script>

<template>
  <NebulaProvider>
    <NebulaCard>
      <NebulaField v-model="nombre" label="Nombre" />
      <NebulaButton icon="plus" @click="notify('success', 'Listo', `Hola, ${nombre}`)">Saludar</NebulaButton>
      <NebulaButton variant="bordered" @click="toggleTheme()">Cambiar tema</NebulaButton>
      <NebulaButton variant="bordered" @click="density.mode = density.mode === 'compact' ? 'comfortable' : 'compact'">Densidad</NebulaButton>
    </NebulaCard>
  </NebulaProvider>
</template>
```

`NebulaProvider` va una sola vez en la raíz: monta los avisos, menús, tooltips y el fondo ambiental.

## 4. Ejecutar

```bash
npm run dev
```

Pulsa «Saludar» para ver el aviso, «Cambiar tema» para pasar a oscuro y «Densidad» para el modo compacto. Activa el movimiento reducido en tu sistema operativo y comprueba que los rebotes desaparecen.

## Qué sigue

- Cambiar el color principal y el movimiento: [tema, densidad y movimiento](../to-skills/customize-theme-and-motion.md).
- Registrar iconos propios: [registrar iconos](../to-skills/register-icons.md).
- Componer o contribuir un componente: [armar un componente](../to-skills/armar-un-componente.md).
- Ver todo funcionando en una aplicación completa: [recorrido por la demo](demo-walkthrough.md).
- Referencia de componentes y servicios: [componentes](../catalog/ui-components.md) y [servicios y directivas](../catalog/ui-services-directives.md).
