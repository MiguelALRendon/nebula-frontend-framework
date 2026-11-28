---
id: skill-build-packaging
title: Construir y validar el empaquetado de la librería
type: to-skill
status: current
source: code
last_verified: 2026-11-28
symbols: [build:lib, NEBULA_DIST]
related: [adr-0003, ref-quality-pipeline]
---

# Construir y validar el empaquetado de la librería

1. `npm run build:lib` genera `packages/ui/dist`: `nebula-ui.js`, `style.css` y las declaraciones `.d.ts`.
2. `npm run typecheck` comprueba tipos en librería y demo.
3. `NEBULA_DIST=1 npm run build -w @nebula/demo` compila la demo **contra el paquete construido** en lugar del código fuente: si falla, el empaquetado está roto.
4. `npm pack --dry-run -w @nebula/ui` (y `-w @nebula/tokens`) muestra el contenido del tarball sin publicar.

El modo normal `npm run dev` consume la librería desde su código fuente para tener recarga inmediata.
