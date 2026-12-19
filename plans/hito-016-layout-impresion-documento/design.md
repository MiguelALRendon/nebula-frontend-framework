# Design — HITO-016 Layout, impresión y documento

> Diseno del hito. Modulo: existente `packages/ui`. Cubre FEAT-009 (US-047) y FEAT-018 (US-065).

## Contexto

Siete componentes nuevos en `packages/ui/src/components/`, con prefijo Nebula desde el inicio (decision comun 6): NebulaDivider, NebulaStack, NebulaGrid, NebulaScrollArea, NebulaKbd, NebulaPrintView y NebulaDocumentViewer. Los existentes (NButton, NIcon...) se renombran en HITO-019; hasta entonces este hito usa su nombre actual (NButton, NIcon, exportados en `packages/ui/src/index.ts`).

## Riesgos y supuestos

- NebulaDocumentViewer necesita una biblioteca pesada (PDF). ADR 0014 (`docs/adr/0014-rendimiento-y-dependencias-externas.md`, "Una biblioteca nueva requiere un ADR corto con alternativa, peso y licencia") obliga a un ADR propio: ADR 0022 (pdfjs-dist), a redactar en este hito con `docs/adr/0000-template.md` (status proposed hasta aprobación del usuario).
- ADR 0004 se cita solo por el mecanismo `--density`; su mínimo de 44 px está superado y lo reemplaza el ADR 0019 de HITO-001. La fuente del objetivo táctil de 24 px es AC-051.2 (requerimientos.md:1198-1215; AC-051.4 dice que 44 px no se exige) y `bossdream_projects/sistema-diseno-nebula/biblia/notas.md`.
- Los nombres de props, eventos y formatos de este diseño no los fija la biblia: son "supuesto — verificar" y se listan en "Preguntas abiertas para el usuario".
- `packages/ui/package.json` solo exporta `.` y `./style.css` y `vite.config.ts:8-9` define una sola entrada lib: el punto de entrada del visor exige cambios de build (increment 2).

## Solapes con componentes existentes

| Existente | Solape | Decision | Motivo | Migración |
|---|---|---|---|---|
| NebulaLightbox (US-036, HITO-013) | El visor muestra documentos, no imágenes | Coexistir, sin tocarlo | Biblia: queda solo para imágenes (requerimientos.md:49,109) | Ninguna |
| NebulaHotkeysHelp (US-036, HITO-013) | Dibuja teclas de atajo | Coexistir; NebulaKbd es la pieza canónica | HITO-013 va antes y no depende de este hito | Pregunta abierta 4: sustituir el marcado propio por NebulaKbd, asignado a HITO-019 si el usuario lo aprueba |
| NSkeleton, NLoader | Estado de carga del visor | Componer (el visor usa NLoader por su nombre actual) | No duplicar indicadores de carga | HITO-019 renombra la importación |

## Decisiones (opcion elegida vs descartadas)

| Decision | Elegida | Descartadas + por que | ADR |
|---|---|---|---|
| Visor de documentos | Punto de entrada separado cargado bajo demanda | Dependencia siempre cargada (descartado: rompe el presupuesto de entrada, ADR 0014 regla 4) | ADR 0014 |
| Biblioteca del visor | pdfjs-dist 6.5.438 (Apache-2.0, engines node >=22.13.0 || >=24; verificado en https://registry.npmjs.org/pdfjs-dist/6.5.438 el 2026-12-02), carga con `import()` y worker bajo demanda | Visor del navegador por iframe (descartado: no controlable ni accesible por teclado de forma uniforme); renderizado propio de PDF (descartado: costo y riesgo desproporcionados) | ADR 0022 (nuevo) |
| Impresión | Hoja de estilo `@media print` propia del componente más `window.print()` | Generar un PDF en cliente (descartado: fuera de AC-065.1, que pide llamar a imprimir del navegador) | Ninguno |

## Entradas múltiples de `@nebulafrw/ui` (contrato; lo crea HITO-016, paso 2.1)

Mecanismo:

- `packages/ui/lib-entries.ts` exporta `libEntries: Record<string, string>` (clave = nombre de salida, valor = fuente relativa a `packages/ui`). Es el único sitio donde se declaran entradas; `vite.config.ts` lo consume y no se vuelve a editar para añadir una.
- Salida: `dist/<clave>.js`; código compartido en `dist/chunks/[name]-[hash].js` (una sola copia de singletons como el diccionario y la pila de capas); un único `dist/style.css` (`cssCodeSplit: false`); tipos en `dist/entries/<clave>.d.ts` porque `tsconfig.build.json` usa `rootDir: src` (no se edita).
- La raíz es la clave `nebula-ui` = `src/index.ts` (`exports["."]` y `dist/index.d.ts` sin cambios).
- `external` se deriva de `dependencies` y `peerDependencies` de `package.json` (paquete y sus subrutas, salvo `.css`): instalar con `npm i -w @nebulafrw/ui` basta.
- `sideEffects` incluye `./dist/chunks/*.js`; una entrada nueva no se añade salvo que tenga efectos al importarla.

Pasos para agregar una entrada (HITO-017, 018, 020):

1. Crear `packages/ui/src/entries/<clave>.ts` (kebab-case) con exports con nombre; sin lógica.
2. Añadir `'<clave>': 'src/entries/<clave>.ts'` a `libEntries`.
3. Añadir `exports["./<clave>"] = { "types": "./dist/entries/<clave>.d.ts", "import": "./dist/<clave>.js" }` en `packages/ui/package.json`.
4. Añadir a `perf-entries.json` `"<Nombre>": "src/entries/<clave>.ts"`; si arrastra una biblioteca pesada, cargarla con `import()` y listarla en `perf-heavy.json`.
5. `npm run build -w @nebulafrw/ui` y `npm test -w @nebulafrw/ui` (`tests/entries.test.ts` valida 1 a 3 para toda entrada). El script `build:lib` solo existe en la raíz.

Reglas: lo exportado solo por una subruta no se reexporta desde la raíz; si `apps/demo` consume una subruta, se añade su alias antes del alias `@nebulafrw/ui` en `apps/demo/vite.config.ts` y su `paths` en el `tsconfig` de la demo; la librería no importa assets (workers, fuentes) con `?url` ni `new URL(..., import.meta.url)` porque el modo lib los incrusta en base64.

## API propuesta (todo supuesto — verificar)

| Componente | Props | Eventos | Slots | Notas |
|---|---|---|---|---|
| NebulaDivider | `orientation: 'horizontal' \| 'vertical'` (def. horizontal), `label?: string` | — | `default` (etiqueta rica) | `role="separator"`, `aria-orientation`; con etiqueta, línea a cada lado |
| NebulaStack | `direction: 'vertical' \| 'horizontal'` (def. vertical), `gap: 1..9` (indice de `--sp-N`, `packages/tokens/css/tokens.css:48-56`), `align`, `justify`, `wrap` | — | `default` | Sin lógica; solo `display:flex` y `gap: var(--sp-N)` |
| NebulaGrid | `columns: number \| string`, `gap: 1..9`, `minItemWidth?` | — | `default` | `display:grid`; con `minItemWidth`, `repeat(auto-fill, minmax(...))` |
| NebulaScrollArea | `axis: 'y' \| 'x' \| 'both'`, `maxHeight?`, `label: string` (nombre accesible) | `scroll` | `default` | Sombras superior/inferior visibles solo si hay desbordamiento en esa dirección; `tabindex="0"`, `role="region"` |
| NebulaKbd | `keys: string[]` o texto en slot, `separator?: string` | — | `default` | Renderiza `<kbd>`; nombres accesibles de teclas desde el diccionario (Ctrl, Mayús, Intro) |
| NebulaPrintView | `documentTitle?: string`, `showButton: boolean` (def. true) | `before-print`, `after-print` | `default` (contenido a imprimir), `actions` | Slot `actions` con `{ print, printing }` (sin `defineExpose`); botón NButton con icono de impresora (clave nueva `printer`) |
| NebulaDocumentViewer | `src: string \| ArrayBuffer \| Uint8Array`, `page` (number, def. 1) con `update:page` (sin `defineModel`), `scale?`, `label?` | `load`, `error`, `update:page` | `loading`, `error` | Punto de entrada propio `@nebulafrw/ui/document-viewer`; teclas ←/→/PageUp/PageDown/Home/End |

La entrada `document-viewer` exporta además `configurePdfViewer({ workerSrc?, load? })` (supuesto — verificar). El consumidor aporta la URL del worker (en Vite: `import url from 'pdfjs-dist/build/pdf.worker.min.mjs?url'`); la librería no lo empaqueta. `load` permite sustituir pdfjs en pruebas.

## Requisitos comunes por componente (US-051 a US-057, US-060, US-070)

| Componente | US-051 densidad y 24 px | US-052 textos | US-053 cifras/estados | US-054 catalogo y capturas | US-055 a11y | US-057 presupuesto | US-060 iconos | US-070 formato regional |
|---|---|---|---|---|---|---|---|---|
| NebulaDivider | aplica: margen con `--density`; no aplica 24 px (no es objetivo táctil) | no aplica: la etiqueta la aporta el consumidor (AC-052.2) | no aplica: sin cifras ni estados | aplica | aplica: separador con orientación | aplica | no aplica: sin iconos | no aplica: sin diferencia por país (AC-070.1) |
| NebulaStack | aplica: gap 2 a 6 cambia con `data-density` | no aplica: sin texto propio | no aplica | aplica | aplica: sin roles extra; el orden DOM es el orden de lectura | aplica | no aplica | no aplica |
| NebulaGrid | aplica: gap 2 a 6 cambia con `data-density` | no aplica | no aplica | aplica | aplica: orden DOM | aplica | no aplica | no aplica |
| NebulaScrollArea | aplica: relleno interno; no aplica 24 px | no aplica: el nombre accesible lo da el consumidor | no aplica | aplica | aplica: foco visible, teclado, movimiento reducido en sombras | aplica | no aplica | no aplica |
| NebulaKbd | aplica: altura de tecla en cómodo/compacto | aplica: nombres accesibles de teclas | no aplica | aplica | aplica: contraste 4.5:1 del texto | aplica | no aplica | no aplica: las teclas no varían por país |
| NebulaPrintView | aplica: botón de 24 px mínimo | aplica: «Imprimir» | no aplica | aplica | aplica: botón con nombre accesible | aplica | aplica: icono de impresora | no aplica |
| NebulaDocumentViewer | aplica: botones de página de 24 px mínimo | aplica: Anterior, Siguiente, Página X de Y, Cargando, Error | aplica: «X de Y» con cifras tabulares; aviso de error con tono error, icono y texto | aplica | aplica: botones, teclado, anuncio de cambio de página | aplica: presupuesto propio del punto de entrada | aplica: flechas y alerta | no aplica: dígitos latinos iguales en México, Estados Unidos y Canadá |

## Lineamientos comunes

- Estilos solo con variables CSS de `@nebulafrw/tokens`; DESIGN.md es la fuente de verdad visual y no se modifica (CLAUDE.md).
- Sin comentarios en el codigo (`.claude/rules/comentarios.md`).
- Checklist de validación: `docs/catalog/checklist-validacion-componentes.md`; resultado por componente en `docs/catalog/registro-validacion/<componente>.md`.

## Preguntas abiertas para el usuario

Todas son supuesto — verificar; el plan avanza con la recomendación.

1. API de los siete componentes (tabla "API propuesta"): ¿se aprueba tal cual? Recomendado: sí.
2. Impresión: ¿forzar tema claro o respetar el activo? Recomendado: forzar claro mientras dura la impresión.
3. NebulaDocumentViewer: ¿solo PDF en v1? ¿Basta como alternativa textual el texto de la página en un contenedor solo para lector de pantalla, sin capa seleccionable? Recomendado: solo PDF y sí; un PDF escaneado sin texto queda sin alternativa y se declara en la auditoría.
4. ¿Sustituir el marcado de teclas de NebulaHotkeysHelp (HITO-013) por NebulaKbd, asignado a HITO-019? Recomendado: sí.
5. Subruta `@nebulafrw/ui/document-viewer` y worker aportado por el consumidor con `configurePdfViewer`: ¿se acepta? Recomendado: sí (el modo lib de Vite incrustaría el worker).
6. Presupuesto del visor (ADR 0014 deja "presupuesto propio" sin valor). Recomendado: entrada estática dentro de 60/10 kB; el chunk diferido de pdfjs y el worker se miden y anotan sin límite, porque previsiblemente superan el tope de 100 kB.
7. Imprimir desde el menú del navegador, sin `print()`, no aísla el contenido de NebulaPrintView. Recomendado: aceptarlo; AC-065.1 pide que el componente llame a imprimir.
8. Navegadores mínimos de pdfjs-dist 6.5.438 frente al ADR 0011: si el build estándar no los cumple, ¿usar el build `legacy`? Recomendado: decidirlo en el ADR 0022 con la medición (ensayo 2026-12-04: el build estándar renderiza en Chrome 158 y usa `Map.prototype.getOrInsertComputed` sin polyfill).

## Prueba simultanea

Directiva del usuario (prueba de multitesting simultaneo): en el QA Increment, todas las pruebas que puedan probarse en simultaneo se prueban en simultaneo. Con `qa.mode = costoso` (decision del usuario: ningun componente sin probar) `qa-run` orquesta los casos obligatorios uno por uno, asi que el paralelismo se exige dentro de cada ejecutor: Vitest con archivos en paralelo, Playwright con varios workers (accesibilidad y regresion visual en la misma tanda de navegador) y Stryker con concurrencia. Lo que comparte estado o depende de orden se serializa con motivo escrito. El reporte declara que corrio en paralelo, que en serie y por que, con tiempos.
