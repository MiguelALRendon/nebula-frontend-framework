---
id: human-demo-walkthrough
title: Recorrido por la demo Nébula
type: human-explanation
status: current
source: both
last_verified: 2026-11-28
symbols: [apps/demo, workspace, openDetail, UserAvatar]
related: [concept-library-demo-boundary, ref-ui-components]
---

# Recorrido por la demo Nébula

Objetivo: entender qué demuestra la aplicación `apps/demo` y cómo explorarla. Es ficticia: valida el sistema de diseño, no es un producto.

## Arranque

```bash
npm install
npm run dev     # http://localhost:5173
```

## Qué probar, en orden

1. **Inicio:** tarjetas planas con métricas, gráficas SVG y esqueletos de carga la primera vez.
2. **Tema:** botón de luna/sol (o la tecla `T`). El tema oscuro tiene su propia identidad, no es una inversión.
3. **Proyectos:** busca, filtra por estado, abre «Consulta» (constructor de condiciones), selecciona filas (aparece la barra flotante) y haz clic derecho sobre una fila.
4. **Detalle:** al abrir un proyecto se crea una pestaña hija ligada a la lista. El botón `‹` colapsa el grupo y muestra un contador. Prueba también los botones de pestaña anterior/siguiente y la lista de todas las pestañas.
5. **Formulario:** «Nuevo proyecto». Pulsa «Crear proyecto» vacío para ver las validaciones junto a cada campo; luego complétalo y observa la notificación.
6. **Catálogo visual** (Configuración): los seis botones en seis estados, campos, tonos, niveles de superficie y flotantes.
7. **Preferencias:** cambia el color principal y el movimiento y mira cómo se redefine todo el sistema.
8. **Móvil:** reduce el ancho a unos 390 px: la navegación pasa a un menú flotante y las tablas a tarjetas.

## Para seguir

- Qué hace cada pieza: @docs/catalog/ui-components.md.
- Por qué se ve así: @docs/concepts/visual-language.md.
- Qué parte es librería y cuál demo: @docs/concepts/library-demo-boundary.md.
