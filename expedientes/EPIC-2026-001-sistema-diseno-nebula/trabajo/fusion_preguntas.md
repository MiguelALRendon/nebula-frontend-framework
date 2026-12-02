# Consolidación de preguntas, EPIC-2026-001

Etapa 1 (cobertura): 36 vacíos de `cobertura` (2 comprobaciones, 4 decisiones PENDIENTES, la sección EN-07 y 29 afirmaciones del esqueleto), más la aprobación de la lista de 100 (AF-010) y CH-RF-21.4: 37 preguntas candidatas, una por origen.
Etapa 2 (consolidación): se compararon todas contra todas. Criterio: dos preguntas son la misma si una respuesta contesta la otra, o si son una sola decisión del mismo asunto sobre el mismo objeto. Resultado: 22 preguntas.
Las contradicciones C-01 a C-12 de `hallazgos_entrevista.md` no están registradas como ítems, así que no sirven de origen `contradiccion:`; sus asuntos quedan cubiertos por los orígenes de abajo (C-01 y C-02 por Q-002 y Q-003; C-03 por Q-006; C-04 por Q-017; C-07 por Q-014; C-08 por Q-010; C-09 por Q-009; C-10 por Q-016; C-11 por Q-015; C-12 por Q-013). C-05 y C-06 (tipografía monoespaciada e iconografía) no generan pregunta: la decisión ya está en ADR y DEC-013 y no bloquea ningún documento.

| pregunta_final | orígenes | preguntas fusionadas | motivo |
|---|---|---|---|
| Q-001 aprobacion-lista-100 | nota:FU-002#aprobacion-lista | ninguna | Única que pide la aprobación de la lista completa; no la contesta ninguna otra. |
| Q-002 conteo-migracion-carcasa | pendiente:DEC-029 | esqueleto:E-8, esqueleto:E-9, esqueleto:E-122 | Una sola decisión sobre NSidebar, NTopbar y NTabStrip: si cuentan como nuevos, si se desacoplan y la demo los consume, y qué pasa con los nombres antiguos. Contestar el conteo y la migración contesta E-8 y E-122; el destino de los nombres (E-9) es parte del mismo asunto. |
| Q-003 alcance-nivel-complejo | pendiente:DEC-031 | esqueleto:E-11 | E-11 repite la misma duda de DEC-031 (Gantt, editores, tablas avanzadas, paleta y rejilla dentro o fuera de la épica y en qué orden). |
| Q-004 orden-prioridad-plazos | pendiente:DEC-032 | esqueleto:E-25, esqueleto:E-54, CH-RF-09.5 | Orden, prioridad y plazos son la misma respuesta; la coherencia de la prioridad (CH-RF-09.5) y la prioridad por feature (E-54) salen de ella. |
| Q-005 esfuerzo-equipo-desarrollo | CH-RF-09.4 | CH-RF-21.4 | Quién estima, cuánto y qué información falta para estimar son una sola respuesta del equipo; CH-RF-21.4 (estimable) se contesta con ella. |
| Q-006 usuario-final-consumidores | esqueleto:E-14 | ninguna | Distinta de Q-007: pregunta por quién usa y la compatibilidad, no por el objetivo. |
| Q-007 objetivo-negocio | esqueleto:E-3 | ninguna | Dolor del generador de interfaces; no la contesta Q-008 (cierre medible). |
| Q-008 cierre-epica-medible | esqueleto:E-51 | ninguna | Cierre y fecha objetivo; las fechas parciales de Q-004 no fijan la condición de cierre, por eso no se fusiona. |
| Q-009 autorizacion-componentes-nuevos | esqueleto:E-19 | ninguna | Gobierno por ADR; aunque Q-001 aprueba la lista, no dice cómo se autoriza lo que DESIGN.md no define. |
| Q-010 detalles-tabla-consulta-aprobados | esqueleto:E-43 | esqueleto:E-104, esqueleto:E-105 | Las tres afirmaciones preguntan si los mismos comportamientos de tabla, paginación y consulta son decisiones aprobadas; una respuesta las contesta. |
| Q-011 reglas-visibilidad-paginacion-contador | esqueleto:E-103 | esqueleto:E-107 | Agrupadas por formato de respuesta (mostrar u ocultar en un valor límite), no por identidad; son dos reglas dentro de una misma pregunta, cada una con su respuesta. |
| Q-012 limite-libreria-persistencia | esqueleto:E-109 | ninguna | Único asunto de transporte y almacenamiento. |
| Q-013 formatos-regionales-idiomas | esqueleto:E-110 | esqueleto:E-111, esqueleto:E-128 | Países, monedas y variante del español son el mismo asunto (configuración regional de una librería agnóstica); la respuesta sobre países contesta las otras dos. |
| Q-014 comportamiento-movil-tactil | esqueleto:E-112 | esqueleto:E-126 | Ambas definen qué exige «móvil»; se pregunta junto el comportamiento por componente y el valor táctil. |
| Q-015 lightbox-tipos-documento | esqueleto:E-113 | ninguna | Único. |
| Q-016 graficas-tonos-color-no-unico-canal | esqueleto:E-114 | ninguna | Único. |
| Q-017 tono-neutro-definicion | esqueleto:E-131 | ninguna | Contestar Q-016 no define el tono neutro. |
| Q-018 alcance-actualizacion-26 | esqueleto:E-120 | ninguna | Única sobre la definición de terminado de los 26 y el significado de «modificado». |
| Q-019 matriz-capturas-catalogo | esqueleto:E-133 | ninguna | Único. |
| Q-020 auditoria-accesibilidad-responsable | esqueleto:E-136 | ninguna | Único. |
| Q-021 presupuesto-rendimiento-punto-entrada | pendiente:DEC-030 | esqueleto:E-49, esqueleto:E-141 | Valores por punto de entrada y consecuencia de superarlos son un solo presupuesto; E-49 y E-141 repiten DEC-030. |
| Q-022 proceso-actual-componentes | seccion:EN-07 | ninguna | Única sobre el proceso actual. |

Cobertura de los 37 orígenes: CH-RF-09.4, CH-RF-21.4, CH-RF-09.5; DEC-029, DEC-030, DEC-031, DEC-032; EN-07; E-3, 8, 9, 11, 14, 19, 25, 43, 49, 51, 54, 103, 104, 105, 107, 109, 110, 111, 112, 113, 114, 120, 122, 126, 128, 131, 133, 136, 141; nota FU-002. Cada uno aparece una vez en la tabla.

## Segunda ronda (sub-preguntas, 2026-12-02)

| pregunta_final | orígenes | preguntas fusionadas | motivo |
|---|---|---|---|
| Q-023 · nombres-appcontainer | subpregunta:Q-002 | ninguna | Decide si AppContainer es NWorkspace y la convención de prefijos. Se mantiene separada de Q-024 y Q-025 porque responde un punto distinto y se contesta de forma independiente (nombre frente a migración frente a inventario); contestar una no contesta las otras. |
| Q-024 · adopcion-demo-alias | subpregunta:Q-002 | ninguna | Adopción por la demo y alias o renombre; distinto de Q-023 y Q-025. |
| Q-025 · aprobacion-inventario-completo | subpregunta:Q-002 | ninguna | Aprobación del inventario que el solicitante pidió explícitamente; distinto de Q-023 y Q-024. |
| Q-026 · orden-descripcion-nivel-complejo | subpregunta:Q-003 | ninguna | Orden y descripción funcional de los diez elementos complejos. |
| Q-027 · persistencia-envio-datos | subpregunta:Q-012 | ninguna | Quién envía y guarda los datos de cinco componentes. |
| Q-028 · impresion-documentos-v1 | subpregunta:Q-015 | ninguna | Tensión con la exclusión de impresión y PDF (DEC-021). |
| Q-029 · estados-neutros-cuatro-tonos | subpregunta:Q-017 | ninguna | Cómo mostrar estados sin tono y autorización de revertir ADR 0006 y la enmienda A3. |
| Q-030 · responsable-accesibilidad-respuesta | subpregunta:Q-020 | ninguna | La respuesta a Q-020 fue «1», no interpretable. Q-020 sigue ABIERTA y Q-030 la aclara: son la misma pregunta por construcción, y al contestar Q-030 se cierra Q-020 con esa respuesta. Se mantienen ambas hasta entonces para no resolver Q-020 con un contenido inexistente. |
| Q-031 · formatos-base | subpregunta:Q-013 | ninguna | Cuáles son los tres formatos base y las monedas y la variante del español por defecto. |
| Q-032 · tactil-44px | subpregunta:Q-014 | ninguna | Valor táctil único y navegadores móviles. |

Avisos de jerga (Q-023, Q-024, Q-025): se mantienen los nombres de componentes porque quien responde es el responsable técnico del sistema de diseño y ya los usa en sus propias respuestas (por ejemplo «AppContainer»); no hay un destinatario de negocio sin conocimiento técnico.
