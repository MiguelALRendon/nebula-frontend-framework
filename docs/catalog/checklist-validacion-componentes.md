# Checklist obligatorio de validación de componentes

estado: aprobado

## Alcance

Se aplica a todo componente de `@miguelalrendon/ui`, nuevo, actualizado o existente (US-066). Deriva de `DESIGN.md` y de los requisitos comunes de la biblia del proyecto. El resultado de cada validación se registra con la [plantilla](registro-validacion/_plantilla.md).

## Criterios

Las rutas `requerimientos.md`, `entendimiento.md` y `notas.md` son las de `bossdream_projects/sistema-diseno-nebula/biblia/`.

| ID | Criterio | Métrica verificable | Fuente | Cómo se comprueba |
|---|---|---|---|---|
| CL-01 | Estilos solo con variables de `@miguelalrendon/tokens` | 0 colores, radios y sombras literales | `DESIGN.md:468` (§15.3); `CLAUDE.md` (Stack) | `theme-check` del pipeline |
| CL-02 | Densidad cómoda por defecto y compacta con `--density` | Alturas, espaciados y filas se reducen en compacto | AC-051.1, `requerimientos.md:1211`; mecanismo de ADR 0004, superado en 44 px por ADR 0019 | Capturas en ambas densidades |
| CL-03 | Objetivo táctil suficiente | Al menos 24×24 px CSS salvo la excepción por espaciado de WCAG 2.5.8; los 44 px no son requisito | AC-051.2 y AC-051.4, `requerimientos.md:1212,1214` | Medición del área interactiva |
| CL-04 | Contraste | Texto al menos 4.5:1; controles e iconos al menos 3:1 | AC-055.2, `requerimientos.md:1302` | Auditoría automática de accesibilidad |
| CL-05 | Foco visible y teclado completo | Toda operación se completa solo con teclado y el foco se ve | AC-055.3, `requerimientos.md:1303`; `DESIGN.md:423-433` (§13) | Prueba de teclado |
| CL-06 | Estado nunca solo con color | Icono, texto y color en cada estado | `DESIGN.md:346-352` (§10.3) | Revisión de las historias |
| CL-07 | Movimiento reducido | Se respeta `prefers-reduced-motion` | `DESIGN.md:248` (§8.5) | Captura con movimiento reducido |
| CL-08 | Control de solo icono con etiqueta | 100 % de los controles de solo icono tienen etiqueta accesible | `DESIGN.md:423-433` (§13) | Auditoría automática de accesibilidad |
| CL-09 | Textos propios traducibles | 0 textos internos fijos; diccionario inyectable es y en | AC-052.1, `requerimientos.md:1235` | Prueba con el diccionario en inglés |
| CL-10 | Cifras tabulares | Importes, cantidades y porcentajes con `font-variant-numeric: tabular-nums` y a la derecha en tablas | AC-053.1, `requerimientos.md:1257` | Revisión de estilos y capturas |
| CL-11 | Estados de negocio sobre cuatro tonos | Cada estado usa un sub-estado del [catálogo](catalogo-subestados.md) y uno de cuatro tonos | AC-053.2, `requerimientos.md:1258` | Prueba del mapeo |
| CL-12 | Versión clara y oscura | Ambas versiones documentadas y legibles | `DESIGN.md:104` (§3.5); `entendimiento.md:105` | Capturas en ambos temas |
| CL-13 | Comportamiento móvil | Ninguna operación esencial se pierde en 390 px de ancho | `DESIGN.md:409` (§12) | Prueba en viewport de teléfono |
| CL-14 | Estados de interacción completos | Reposo, hover, presionado, foco, deshabilitado y, si aplica, carga; ninguna operación depende solo de hover | `entendimiento.md:105`; `DESIGN.md:409` (§12) | Historias por estado |
| CL-15 | Cobertura y mutación | Cobertura al menos 80 % y mutación al menos 60 % sobre lo nuevo o modificado | ADR 0012, `docs/adr/0012-umbrales-de-calidad-y-pipeline.md:21` | Vitest y Stryker |
| CL-16 | Presupuesto por punto de entrada | Hasta 60 kB de JS y 10 kB de CSS gzip, ampliable a 100 y 15 kB con justificación | AC-057.2 y AC-057.3, `requerimientos.md:1348-1349` | Medición del paquete construido |
| CL-17 | Documentación con capturas | Historia en Histoire con matriz claro/oscuro, cómodo/compacto y movimiento reducido | AC-054.1 y AC-054.3, `requerimientos.md:1280,1282` | Historias y capturas de Playwright |
| CL-18 | Agnóstico del dominio y nombrado | Solo props, slots y servicios; nombre en inglés con prefijo `Nebula` | `entendimiento.md:96,109` | Revisión de la API pública |
| CL-19 | Visibilidad de NebulaPagination | Con menos de 5 filas totales se ocultan los controles de página y el selector de tamaño y se mantiene el texto de total; con 5 o más se muestran | AC-016.1 y AC-016.2, `requerimientos.md:451-452`; AC-066.5, `requerimientos.md:1549` | Prueba con 4 y con 5 filas |
| CL-20 | Visibilidad de NebulaCounterBadge | Con 0 no se pinta la burbuja y el control conserva su etiqueta accesible con «0»; de 1 a 99 muestra el número; sobre 99 muestra «99+» | AC-032.2 y AC-032.3, `requerimientos.md:794-795`; AC-066.5, `requerimientos.md:1549` | Prueba con 0, 1, 99 y 100 |
| CL-21 | Geometría | Radio principal de 32 px por token cuando la escala lo permite, botón con texto en cápsula, botón de solo icono circular y 0 bordes estructurales | `DESIGN.md:113-122` (§4) | Revisión visual y de estilos |
| CL-22 | Superficies | Neumorfismo solo en interactivos (elevado en reposo, hundido al presionar o editar), contenedores no interactivos planos y luz diagonal superior izquierda | `DESIGN.md:125-137` (§5.1 y §5.2) | Revisión visual |
| CL-23 | Vidrio solo en flotantes | Solo en las superficies flotantes de §6.1; la legibilidad prevalece | `DESIGN.md:163-189` (§6); AC-055.4, `requerimientos.md:1304` | Revisión visual y contraste |
| CL-24 | Formato regional | En componentes con diferencia por país: México por defecto, Estados Unidos y Canadá, ampliable por configuración | AC-070.1 a AC-070.3, `requerimientos.md:1630-1632` | Pruebas por región |
| CL-25 | Iconografía | Iconos del registro Lucide; AnimateIcons solo mediante `registerIcons()` y todo funciona sin él | AC-060.1 a AC-060.3, `requerimientos.md:1415-1417`; `DESIGN.md:192-199` (§7.1) | Prueba sin AnimateIcons registrado |

## Reglas de visibilidad

Los criterios CL-19 y CL-20 recogen las reglas que la biblia delega en el asistente (`entendimiento.md:95`) para NebulaPagination y NebulaCounterBadge. Se basan en buenas prácticas de código y accesibilidad y Gestión de proyecto las aprobó con este checklist el 2026-12-05.

## Aplicación no negociable

- Un componente que incumple un solo criterio CL no se acepta; no hay excepciones por caso ni por prioridad.
- Un componente ausente de `DESIGN.md` se incluye si cumple todos los criterios CL; no requiere un ADR por componente. Se acepta con su registro de validación y sin ADR propio.
- El resultado de cada validación se registra en `docs/catalog/registro-validacion/<componente>.md` a partir de la [plantilla](registro-validacion/_plantilla.md).
- Cambiar un criterio de este checklist exige un ADR aprobado (AC-059.1).

## Registro de aprobación

| Campo | Valor |
|---|---|
| Aprobado por | Gestión de proyecto (usuario de la sesión) |
| Fecha | 2026-12-05 |
| Versión aprobada | 1 |
| Estado | aprobado |

Precondición para los hitos posteriores: HITO-001 cerrado y checklist aprobado (AC-066.2).
