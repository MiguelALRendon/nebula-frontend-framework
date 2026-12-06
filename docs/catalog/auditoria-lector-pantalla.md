---
id: ref-auditoria-lector-pantalla
title: Guion de auditoría manual con lector de pantalla
type: reference
status: current
source: code
last_verified: 2026-12-05
symbols: [packages/ui/e2e/NButton.a11y.spec.ts, docs/catalog/registro-validacion/NButton.md]
related: [adr-0010]
---

# Guion de auditoría manual con lector de pantalla

Pares lector y navegador (supuesto, por confirmar): NVDA con Firefox y VoiceOver con Safari. Se registra cuál se usó.

## Antes de cada versión

1. «El desarrollador» corre `npm run test:a11y -w @nebula/ui` y confirma que está en verde.
2. Ejecuta el guion de abajo con cada par disponible.
3. Firma en `docs/catalog/registro-validacion/<Componente>.md`, con fecha y resultado, la línea `Auditoria WCAG 2.2 AA: pendiente|pasada (fecha)`.

Mientras no haya firma, la línea queda en `pendiente`. El piloto `NButton` está en `pendiente`.

## Guion

| Paso | Acción | Lectura esperada |
|---|---|---|
| 1 | Abrir la historia del componente y navegar con Tab | El foco llega a cada control en orden visual y se ve el anillo |
| 2 | Enfocar un botón con texto | Se anuncia el texto y el rol «botón» |
| 3 | Enfocar un botón solo-icono | Se anuncia su etiqueta (por ejemplo «Agregar») y el rol «botón», sin leer el icono |
| 4 | Activar con Enter y con Espacio | La acción se dispara una vez por pulsación |
| 5 | Enfocar un botón deshabilitado | Se anuncia como no disponible |
| 6 | Enfocar un botón cargando | Se anuncia como ocupado |
| 7 | Activar movimiento reducido en el sistema y repetir | No hay animaciones ni transiciones apreciables |
