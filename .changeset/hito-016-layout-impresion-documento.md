---
'@nebulafrw/ui': patch
---

Componentes nuevos `NebulaDivider`, `NebulaStack`, `NebulaGrid`, `NebulaScrollArea`, `NebulaKbd`, `NebulaPrintView` y `NebulaDocumentViewer`. El icono `printer` se suma al registro y las claves `nebula.kbd.*`, `nebula.printview.*` y `nebula.documentviewer.*` al diccionario (se retiran `nebula.hotkeys.ctrl`, `nebula.hotkeys.shift` y `nebula.hotkeys.alt`).

`NebulaStack` y `NebulaGrid` indexan `gap` a `--sp-1` a `--sp-9` (un valor fuera de rango se acota y uno no numérico usa 4). `NebulaScrollArea` exige `label` y muestra sombras de borde solo con desbordamiento. `NebulaKbd` lee las teclas especiales con su nombre accesible. `NebulaHotkeysHelp` dibuja sus teclas con `NebulaKbd`.

`NebulaPrintView` imprime su contenido con `window.print()`: fuerza el tema claro, oculta el resto de la página con `@media print` y lo restaura al terminar; imprimir desde el menú del navegador no aísla el contenido. `NebulaDocumentViewer` abre PDF con `pdfjs-dist` (ADR 0022), cargado de forma diferida, y vive en la subruta `@nebulafrw/ui/document-viewer`: la aplicación aporta el worker con `configurePdfViewer({ workerSrc })`. El texto de la página va en un contenedor solo para lectores; un PDF escaneado no tiene alternativa textual.

Las entradas de la librería se declaran en `packages/ui/lib-entries.ts`; el paquete añade `pdfjs-dist` a `dependencies` y los fragmentos compartidos a `sideEffects`.

Las cabeceras y pies de `NebulaDialog`, `NebulaFloatingWindow`, `NebulaDrawer`, `NebulaBottomSheet` y `NebulaLightbox` pasan de `<header>` y `<footer>` a `<div>` para no repetir banner y contentinfo dentro de los diálogos.
