---
status: accepted
date: 2026-12-18
amended-by: 0030 (Firefox)
deciders: [responsable del proyecto]
---

# 0022. `pdfjs-dist` para el visor de documentos

> Enmendado por [ADR 0030](0030-retiro-de-firefox.md) en lo relativo a Firefox.

## Context and Problem Statement

`NebulaDocumentViewer` (US-065, HITO-016) muestra documentos PDF con navegación de páginas. Dibujar un PDF exige una biblioteca pesada. La [constitución](../constitution.md) la admite si se envuelve, se viste con los tokens y se carga de forma diferida, y el [ADR 0014](0014-rendimiento-y-dependencias-externas.md) exige un ADR con alternativa, peso y licencia para cada biblioteca nueva. La constitución se enmendó el 2026-12-18 para llevar la impresión y el visor PDF al alcance de la v1.

## Considered Options

- `pdfjs-dist` 6.5.438, cargada con `import()` y con el worker aportado por la aplicación.
- El visor del navegador mediante `iframe` o `object` (descartado: no se controla su aspecto ni su teclado, y no ofrece alternativa textual uniforme).
- Dibujar PDF con código propio (descartado: costo y riesgo desproporcionados).
- El build `legacy` de `pdfjs-dist` (alternativa de respaldo, ver «Navegadores»).

## Decision Outcome

Elegida: **`pdfjs-dist` 6.5.438, exacta y en `dependencies`**, con estas reglas:

- Licencia Apache-2.0, compatible con la licencia MIT del paquete. `engines`: Node `>=22.13.0 || >=24`; el repositorio usa Node 22.
- Solo PDF en la v1.
- Subruta propia `@miguelalrendon/ui/document-viewer` (`NebulaDocumentViewer` y `configurePdfViewer`); la raíz del paquete no los exporta y no arrastra `pdfjs-dist`. La entrada la declara `packages/ui/lib-entries.ts` y `exports["./document-viewer"]`, y `vite.config.ts` deriva los externos de `dependencies` y `peerDependencies`.
- La biblioteca se carga con `import('pdfjs-dist')` al montar el visor. El worker lo aporta la aplicación con `configurePdfViewer({ workerSrc })` (en Vite, `import url from 'pdfjs-dist/build/pdf.worker.min.mjs?url'`): el modo biblioteca de Vite incrusta en base64 los recursos importados con `?url`, así que la librería no empaqueta el worker. `configurePdfViewer({ load })` sustituye la biblioteca en pruebas.
- Alternativa para lector de pantalla: el texto de la página actual (`getTextContent()`) en un contenedor solo para lectores, junto al lienzo. **Un PDF escaneado, sin capa de texto, no tiene alternativa**: el visor lo declara con «Esta página no tiene texto disponible» y la limitación consta en la auditoría de accesibilidad.
- Un PDF corrupto, sin páginas o protegido con contraseña cae en el aviso de error sin romper; el tamaño del lienzo se acota a 16 777 216 píxeles conservando la proporción y la escala a 0,25 a 4.

### Endurecimiento

Verificado contra `pdfjs-dist` 6.5.438: `getDocument` ya no tiene la opción `isEvalSupported` (el código de la biblioteca no usa `eval` ni `new Function`) y los scripts de PDF (`enableScripting`) solo existen en la capa de anotaciones y en el entorno aislado (`pdf.sandbox`), que el visor no usa; por eso `getDocument` recibe solo la fuente. `tests/NebulaDocumentViewer.test.ts` falla si una versión nueva reintroduce `isEvalSupported` en los parámetros o `eval` en el código, para fijar entonces la opción de forma explícita.

### Peso

Medido el 2026-12-18 con `pdfjs-dist` 6.5.438:

| Parte | Gzip |
|---|---|
| Entrada estática (`document-viewer.js`, con el componente) | 2.74 kB (JS) |
| Punto de entrada `NebulaDocumentViewer` (`npm run perf`) | 25.54 kB JS y 1.92 kB CSS, dentro de 60 kB y 10 kB |
| Fragmento diferido de `pdfjs-dist` (build estándar) | 147.42 kB (135.98 kB del archivo `pdf.min.mjs` sin empaquetar) |
| Worker `pdf.worker.min.mjs` (estándar) | 378.11 kB |
| Fragmento y worker del build `legacy` | 155.54 kB y 395.09 kB |

Presupuesto: la entrada estática cumple los límites de siempre (60 kB de JS y 10 kB de CSS); el fragmento diferido y el worker se miden y se anotan sin límite, porque superan el tope de 100 kB.

### Navegadores

El build estándar usa `Map.prototype.getOrInsertComputed` sin polyfill; el `legacy` lo incluye con core-js. Según la compatibilidad publicada (no verificada en este repositorio), esa función existe desde Chrome y Edge 145, Firefox 144 y Safari 26.2, de modo que las últimas dos versiones de Chrome, Edge, Firefox y Safari del [ADR 0011](0011-navegadores-evergreen.md) la tienen. Medido: el build estándar abre, dibuja y navega `muestra.pdf` en Chromium 159 (pruebas `hito016-us065` y las de accesibilidad del visor). Firefox y WebKit no se miden en local (política de verificación): la comparación va en CI. Si CI mostrara un fallo en alguno, el respaldo es el build `legacy`, que solo cambia las rutas `pdfjs-dist/legacy/build/…` de `configurePdfViewer({ load, workerSrc })` y suma 8 kB (biblioteca) y 17 kB (worker) gzip.

### Consequences

- Positiva: quien no importa `@miguelalrendon/ui/document-viewer` no paga nada de `pdfjs-dist`; el visor cumple teclado, anuncio de página y alternativa textual.
- Negativa: la aplicación debe aportar el worker; el fragmento diferido y el worker superan los 100 kB.
- Neutral: el mecanismo de entradas múltiples (TD-25) queda genérico para los hitos siguientes.

## More Information

[plans/hito-016-layout-impresion-documento](../../plans/hito-016-layout-impresion-documento/plan.md), [ADR 0009](0009-api-publica-y-versionado-semantico.md), [ADR 0014](0014-rendimiento-y-dependencias-externas.md) y `docs/catalog/registro-validacion/NebulaDocumentViewer.md`.
