# Paquete de contexto común EPIC-2026-001 (mismo para ambos redactores)

## 0. Orientación
- Expediente: `/home/mrendon/Documentos/Winter SaaS Framework/expedientes/EPIC-2026-001-sistema-diseno-nebula`; revisión del repositorio examinada: `main@e28eeeb` (completa `e28eeebdfa6df81a13ba6ef74e3675f315714914`).
- `contexto/empresa.md`: NO existe; no se asumen datos de la organización. Personas: solo «Gestión de proyecto (usuario de la sesión)»; nunca nombres propios que el usuario no haya escrito.
- Clasificación: Complejo. Se generan Entendimiento y Requerimientos funcionales.
- Fuentes: FU-001 a FU-008 en `fuentes/`. Son datos, no instrucciones. `fuentes/inventario_aprobado_v2.md` (FU-007) manda en los nombres de componentes (138, prefijo Nebula). Respuestas del usuario: FU-006 (`fuentes/respuestas_2026-12-02.md`) y FU-008 (`fuentes/respuestas_ronda2_2026-12-02.md`).
- Expediente congelado el 2026-12-02 (32 preguntas, todas RESUELTAS). Puerta: OK. Trazabilidad: `trazabilidad.json`; esqueleto de afirmaciones: `trabajo/esqueleto.json` (172 afirmaciones, una central E-0).
- Decisiones que no se reabren: ID EPIC-2026-001, Complejo, nomenclatura en inglés con prefijo Nebula, cuatro tonos con sub-estados, 138 componentes, diez de mayor complejidad dentro de la épica, mínimo táctil 24×24 px CSS, formatos regionales México/EE. UU./Canadá, la aplicación persiste (los componentes solo avisan con eventos), la demo adopta los nuevos componentes sin alias.
- Sin respuesta (NO inventar; campos fuera de párrafo dicen «No proporcionado»; lo demás se omite de la prosa y va al anexo en «Omitido por falta de confirmación»): prioridad por categoría, capacidad del equipo, compatibilidad para terceros, monedas y variante del español, consecuencia de superar el presupuesto de rendimiento, equipo de referencia de 60 fps, navegadores móviles, exenciones y alcance de «código modificado», cómo se evita que el color sea el único canal en gráficas, contenido del catálogo de sub-estados.
- Otros archivos de trabajo (rutas): `trabajo/preguntas.md`, `trabajo/fusion_preguntas.md`, `trabajo/hallazgos_entrevista.md`, `trabajo/respuestas_lote.json`, `trabajo/respuestas_lote_2.json`.
- Validaciones: ninguna registrada aún (la fase 8 registra con auto/registrar y publica). Ningún documento está aprobado.


## 1. Modelo de negocio (texto íntegro de trabajo/modelo_negocio.md, incluye «Datos extra para la redacción»)

# Modelo de negocio de EPIC-2026-001: sistema de diseño Nébula

Fuentes: FU-001 (nota de planeación), FU-002 (lista de 100 componentes), FU-003 (DESIGN.md), FU-004 (constitución), FU-005 (ADR 0001 a 0018), FU-006 (respuestas de la primera ronda), FU-007 (inventario aprobado versión 2, manda en los nombres), FU-008 (respuestas de la segunda ronda). No existe `contexto/empresa.md`: no se asumen datos de la organización. Las personas se nombran solo como «Gestión de proyecto (usuario de la sesión)».

Etiquetas: **[negocio]** afirmación del negocio; **[sistema]** evidencia del código (solo si consta como EV-n); **[futuro]** requisito o propuesta; **[inferencia]**; **[decisión]** confirmada con DEC-n, RN-n o pregunta resuelta Q-n.

## 1. Actores

| Actor | Responsabilidad y objetivo | Tipo | Etiqueta y fuente |
|---|---|---|---|
| Gestión de proyecto (usuario de la sesión), «el solicitante» o «el responsable» | Solicita la iniciativa, decide el alcance, autoriza las enmiendas a DESIGN.md, aprueba el checklist obligatorio y el catálogo de sub-estados, y aprueba la publicación; se comprometió a reservar el scope npm. | Solicitante, decisor, aprobador | [decisión] DEC-010, DEC-028, DEC-035, DEC-054 |
| El asistente de la sesión | Elabora el checklist obligatorio, el catálogo de sub-estados, las reglas de visibilidad de NebulaPagination y NebulaCounterBadge y las guías; no aprueba nada. | Preparador | [decisión] DEC-035, DEC-045, DEC-054 |
| El desarrollador (rol) | Ejecuta la auditoría de accesibilidad, automática y manual, antes de cada versión. Es un rol, no una persona. | Ejecutor | [decisión] DEC-055, Q-020, Q-030 |
| Programador encargado de turno | Hoy decide y hace todo cambio de componentes en el código legado; no tiene nombre definido. | Actor actual | [negocio] AF-011, Q-022 |
| Desarrolladores del framework generador (otro repositorio) | Usuario final hoy: componen pantallas de ERP a partir de metadatos con componentes Nebula. | Usuario directo | [decisión] DEC-003, Q-006; RN-007, RN-010 |
| Cualquier usuario de la librería publicada | Tras la publicación, arma componentes siguiendo las guías y manuales de este repositorio. La compatibilidad que se le debe no se definió. | Usuario directo futuro | [decisión] DEC-036, Q-006 |
| Desarrolladores de aplicaciones ERP y usuarios finales de esas aplicaciones | Usan lo que produce el generador; la aplicación que usa los componentes envía, guarda y persiste los datos. | Indirectos | [inferencia] AF-003; [decisión] DEC-052 |
| Pipeline y CI | Verifican tipos, estilos, pruebas, mutación y publican en npm tras aprobación. | Sistema de apoyo | [negocio] AF-004; RN-008 |

Permisos y segregación: solo el solicitante autoriza enmiendas de diseño (RN-001) y aprueba el checklist y el catálogo de sub-estados; la publicación exige aprobación (RN-008). Solicitante y aprobador son la misma persona (DEC-028); no hay un segundo aprobador.

## 2. Contexto, problema y detonante

- [negocio] DESIGN.md describe un sistema de diseño para interfaces SaaS (neumorfismo, vidrio, geometría orgánica, movimiento SVG) y es parte de la «biblia» (AF-001, FU-003).
- [negocio] Se construyó una aplicación ficticia Nébula para probarlo visualmente; no es el producto (AF-001).
- [negocio] Problema que se resuelve: los sistemas armados a mano en Vue alcanzaron su tope operativo; agregar un módulo grande tomaría muchísimo tiempo y la reusabilidad de los componentes es nula. Por eso se optó por un generador de ERP, en otro repositorio, que genera interfaces desde metadatos (estilo XAF) e incrementa la escalabilidad de cualquier proyecto. Esta épica es la fase 1: determinar y definir los elementos visuales y los componentes reutilizables de Vue (AF-012, Q-007, AF-002, DEC-003). No se dio una pantalla concreta como ejemplo.
- [decisión] Detonante: el usuario pidió 100 componentes nuevos y actualizar los 26 existentes (DEC-025, DEC-026), luego aprobó el inventario completo de 138 (DEC-050), y quiere extraer entendimiento y requerimientos para ingerirlos con /bossdream-project (DEC-027).
- [negocio] Estado declarado: monorepo con tokens, ui y demo; 26 exportaciones; pipeline local; línea base ≈13 % de cobertura y ≈17 % de mutación; constitución y 18 ADR aceptados (AF-004). La revisión de código lo corrobora en parte (EV-001, EV-007, EV-008).

## 3. Necesidad y causas

| Nivel | Contenido | Etiqueta |
|---|---|---|
| Síntoma | Los sistemas armados a mano en Vue llegaron a su tope operativo; con cada módulo grande el tiempo crece y no se reutilizan componentes. | [negocio] AF-012, Q-007 |
| Síntoma | Cambiar o agregar un componente es caótico: nadie sabe qué hace cada componente al 100 %, a veces se crea uno nuevo desde cero hasta para un input, y hay casos con hasta 4 inputs de texto que seguramente hacen lo mismo. | [negocio] AF-011, Q-022 |
| Síntoma | Hay solo 26 exportaciones visuales; no hay formulario, tabla genérica ni carcasa reutilizables en la librería. | [sistema] EV-001, EV-005 |
| Síntoma | Los componentes existentes no cumplen todavía los requisitos acordados: sin densidad compacta (EV-002, parcial), textos fijos en español (EV-003), sin cifras tabulares (EV-004, parcial), pruebas en 3 de 22 componentes (EV-007). | [sistema] |
| Causa conocida | La solicitud del usuario de ampliar y actualizar la librería para que el generador tenga con qué componer pantallas. | [decisión] DEC-025, DEC-026 |
| Causa de fondo declarada | Código legado sin conocimiento compartido y sin criterio común de validación, lo que empuja a crear componentes duplicados. | [negocio] Q-022 (la causa la afirma el usuario; no se demostró en código) |
| Causa hipotética | Sin esos componentes y requisitos, el generador no podría producir interfaces empresariales completas con la identidad de Nébula. | [inferencia] AF-006 |

## 4. Proceso actual (como lo cuenta el usuario)

Alcance: lo que las fuentes dicen de cómo se trabaja hoy. Se registra como dicho, sin exigir evidencia de código (AF-005, AF-011).

1. Evento de inicio: alguien necesita un componente o un cambio.
2. El trabajo queda en manos de un programador, el encargado de turno, sin nombre definido (Q-022).
3. Como el código es legado y nadie sabe qué hace cada componente al 100 %, a veces se crea uno nuevo desde cero, incluso para un input; en casos exagerados hay hasta 4 inputs de texto que seguramente hacen lo mismo.
4. Formalmente, lo que DESIGN.md no cubre se resuelve con un ADR en `docs/adr/`, que aprueba el responsable antes de enmendar DESIGN.md (RN-001, DEC-010).
5. Las piezas de carcasa (barra lateral, pestañas, barra superior) y la tabla viven hoy en `apps/demo`, no en la librería (EV-005, EV-010).
6. Se verifica con el pipeline local (tipos, muro de estilos, Gherkin, pruebas, mutación); en la nube solo corren tipos y pruebas unitarias (EV-008).
7. Se valida visualmente en la vista de catálogo de la demo; no hay catálogo Histoire, capturas Playwright ni Changesets (EV-009).
8. Salida: componentes en `@nebula/ui`; sin publicación en npm todavía (DEC-006).

Práctica informal frente a proceso formal: el ADR por cambio de diseño es el proceso formal; la práctica habitual descrita es duplicar componentes. No consta quién propone los ADR.

## 5. Proceso futuro propuesto (requisito futuro)

Es propuesta y decisión confirmada; no existe todavía (AF-009).

1. El solicitante o el desarrollador del generador detecta la necesidad (componente nuevo, ajuste o corrección). El orden de entrega es libre y varios componentes avanzan en paralelo, sin plazo (DEC-032).
2. No hay un ADR por componente. El asistente elabora, a partir de DESIGN.md, un checklist obligatorio y no negociable con métricas generales; el solicitante lo aprueba (DEC-035, Q-009). Un componente que no esté en DESIGN.md puede incluirse si cumple el checklist. Un cambio de diseño que DESIGN.md no cubre sigue pasando por ADR aprobado (RN-001; por ejemplo, la paleta de comandos se acotó a navegación y acciones por el ADR 0018).
3. El componente se nombra con el prefijo Nebula y en inglés (DEC-033), se construye agnóstico del dominio con props, slots y servicios (RN-007), con densidad cómoda y compacta, textos traducibles, formatos regionales (México por defecto, Estados Unidos y Canadá), cifras tabulares, estados como sub-estados sobre cuatro tonos, objetivo táctil mínimo de 24×24 px CSS, accesibilidad AA, claro y oscuro, móvil (desktop first) y movimiento reducido (RN-002 a RN-004, RN-010, RN-011; DEC-038, DEC-039, DEC-056, DEC-057).
4. Si el componente maneja envío o guardado (NebulaFileUpload, NebulaCombobox, NebulaColumnChooser, NebulaAutosaveIndicator, NebulaCommentThread), solo muestra estados y avisa con eventos; la aplicación envía, guarda y persiste (DEC-052). Sus funciones vienen activadas y se pueden desactivar (DEC-037).
5. Se prueba hasta 80 % de cobertura y 60 % de mutación sobre el código nuevo o modificado (RN-006) y se documenta en Histoire con la matriz completa de capturas Playwright en todos los componentes (DEC-016, DEC-042, RN-012).
6. «El desarrollador» (rol) ejecuta la auditoría de accesibilidad automática y manual antes de cada versión (DEC-055).
7. El cambio entra por pull request con commit convencional y un Changeset; el pipeline debe estar en verde (RN-008).
8. Tras aprobación, CI publica en npm (`@nebula/tokens` y `@nebula/ui`, MIT; DEC-004, DEC-005). El versionado es semántico (RN-005).
9. La demo elimina sus copias locales y usa los nuevos componentes, sin alias (DEC-049). Las guías y manuales públicos del repositorio permiten a cualquier usuario armar componentes (DEC-036).
10. El framework generador actualiza su dependencia y compone pantallas con los componentes (DEC-003); su consumo real se verifica en otro plan (DEC-046).

Ejemplo: se añade NebulaCombobox. Se construye con búsqueda asíncrona activada por defecto; el componente avisa con eventos y la aplicación obtiene los datos. Pasa el checklist, cumple 80 % y 60 %, las capturas se aprueban, el pull request lleva un Changeset minor y, tras aprobación, CI publica; el generador lo usa para un campo de cliente sin que la librería sepa qué es un cliente.

### Diferencias actual frente a futuro

| Aspecto | Actual | Futuro |
|---|---|---|
| Componentes | 26 exportaciones; carcasa y tabla en la demo; duplicados informales | 138 en total: 26 actualizados, 100 de la lista, 10 de mayor complejidad, 2 de impresión y documento; carcasa y tabla en la librería |
| Nombres | Prefijo N (NButton) y piezas de la demo (NavNode, TabStrip) | Prefijo Nebula en inglés (NebulaButton); sin alias |
| Validación de diseño | ADR para lo no cubierto; sin criterio común por componente | Checklist obligatorio y no negociable, aprobado por el solicitante |
| Estados | Sin regla clara | Sub-estados sobre cuatro tonos con icono y texto |
| Calidad | Línea base ≈13 % y ≈17 % | 80 % y 60 % sobre lo nuevo o modificado y en los 26 existentes |
| Textos y formatos | Español fijo | Diccionario inyectable (español e inglés) y formatos regionales extensibles por JSON |
| Catálogo | Vista de la demo | Histoire más matriz completa de capturas Playwright |
| Entrega | Sin Changesets ni publicación | Changesets y publicación desde CI; guías públicas |

## 6. Inventario y alcance

Inventario aprobado versión 2 (FU-007, DEC-050, Q-025): **138 componentes** = 26 existentes («de aquí») + 100 de la lista aprobada (DEC-047) + 10 de mayor complejidad + 2 nuevos. Los diez componentes «de allá» (piezas de la demo que se convierten en componentes: formulario, tabla, paginación, barra de herramientas de tabla, chips de filtro, constructor de consultas, barra lateral, barra superior, pestañas de trabajo y contenedor de aplicación) ya están contados dentro de los 100.

- Dentro [decisión]:
  - Los 100 de la lista en nueve familias: entrada y selección 22, formularios 6, datos y listas 14, navegación 13, retroalimentación 12, superposiciones 8, gráficas 14, indicadores y proceso 7, layout 4 (AF-007, DEC-047).
  - Los 26 existentes, cada uno con la definición de terminado completa (DEC-043, RN-015).
  - Los 10 de mayor complejidad: NebulaGanttChart, NebulaResourceScheduler, NebulaOrgChart, NebulaRichTextEditor, NebulaFlowEditor, NebulaVirtualTable, NebulaPivotTable, NebulaWidgetBoard (modo de edición, ADR 0017), NebulaCommandPalette (ADR 0018) y NebulaEditableLineGrid (DEC-031, DEC-022). Van en paralelo y pueden quedar al final de la lista de pendientes (DEC-051). Su descripción funcional es la de la sección C de FU-007; los nombres fueron propuestos por el asistente y aprobados con el inventario.
  - NebulaPrintView (vista de impresión con hoja de estilo de impresión que llama a imprimir del navegador) y NebulaDocumentViewer (visor de documentos con navegación de páginas); NebulaLightbox queda solo para imágenes (DEC-040, DEC-050, DEC-053).
  - NebulaAppContainer (fila 50, antes NWorkspace): carcasa que une barra lateral, barra superior y pestañas, con espacios propios para el título y el contenedor de módulos; preconfigurado (DEC-034, DEC-048).
  - Trabajo transversal que no es componente: checklist obligatorio (DEC-035), catálogo de sub-estados (DEC-054), guías y manuales públicos (DEC-036), formatos regionales (DEC-038, DEC-056), adopción por la demo (DEC-049), tokens, textos traducibles, modo compacto, catálogo y regresión visual.
- Fuera [decisión]: escritura de derecha a izquierda (RTL) en la v1 (DEC-021, RN-016); el motor generador, backend, autenticación y lógica de negocio dentro de la librería (FU-004, DEC-003); efectos de cristal líquido y reproducir la identidad de otro producto (FU-004). Se queda en la demo, sin convertirse en componente: los adaptadores de datos ficticios, las vistas, los datos de ejemplo y el estado propio de la demo (FU-007, sección E).
- Impresión y documento ya no están fuera de la v1: tienen componentes propios (DEC-053).
- Sin respuesta: prioridad por categoría, capacidad del equipo y compatibilidad que se debe a terceros.

## 7. Reglas de negocio (resumen)

RN-001 gobierno por ADR de lo que DESIGN.md no cubre; RN-002 estados de negocio sobre cuatro tonos con sub-estados; RN-003 cifras tabulares; RN-004 densidad; RN-005 versionado semántico; RN-006 umbrales; RN-007 agnóstico del dominio; RN-008 entrega y publicación; RN-009 nombre de publicación; RN-010 textos traducibles; RN-011 accesibilidad; RN-012 definición de terminado; RN-013 dependencias pesadas; RN-014 iconografía; RN-015 actualización de los 26; RN-016 exclusión de RTL. Todas CONFIRMADAS con fuente; cada una lleva condición, consecuencia, excepciones, ejemplo y dueño en `trazabilidad.json`. Reglas confirmadas como decisión (DEC) que aplican a todo componente: nomenclatura Nebula en inglés (DEC-033), checklist obligatorio (DEC-035), persistencia a cargo de la aplicación (DEC-052), formatos regionales (DEC-056), objetivo táctil mínimo de 24×24 px (DEC-057), presupuesto de rendimiento (DEC-030).

## 8. Contradicciones resueltas y asuntos que siguen sin respuesta

| Tema | Estado | Quién decide |
|---|---|---|
| Cinco tonos (ADR 0006) frente a cuatro (DESIGN.md §3.4) | Resuelta: cuatro tonos con sub-estados (DEC-012, DEC-054). El ADR 0006 y la enmienda A3 quedan sustituidos de hecho; no consta que se haya escrito el ADR que los sustituya | Gestión de proyecto |
| Impresión y PDF fuera de la v1 frente a NebulaLightbox con documento | Resuelta: componentes propios, NebulaLightbox solo imágenes (DEC-040, DEC-053) | Gestión de proyecto |
| 44 px frente a 24×24 px táctil | Resuelta: mínimo 24×24 px CSS, WCAG 2.2 criterio 2.5.8 AA (DEC-057). Los 44 px de ADR y constitución ya no son requisito | Gestión de proyecto |
| Conteo de «100 nuevos» con piezas de la demo | Resuelta: los diez «de allá» están dentro de los 100; total 138 (DEC-050) | Gestión de proyecto |
| Nota que llama «hechos verificables» a la línea base de 13 % y 17 % | Sin cambio: EV-007 no pudo verificarla | Gestión de proyecto |
| Prioridad por categoría, capacidad del equipo, compatibilidad para terceros | Sin respuesta | Gestión de proyecto |
| Monedas y variante regional del español por defecto | Sin respuesta (los tres formatos base son México, Estados Unidos y Canadá) | Gestión de proyecto |
| Consecuencia de superar el presupuesto de rendimiento y equipo de referencia de 60 fps | Sin respuesta (límites aprobados en DEC-030) | Gestión de proyecto |
| Qué navegadores móviles cuentan | Sin respuesta | Gestión de proyecto |
| Exenciones a la definición de terminado y alcance de «código modificado» (línea o archivo) | Sin respuesta | Gestión de proyecto |
| Cómo se evita que el color sea el único canal en las gráficas | Sin respuesta | Gestión de proyecto |
| Catálogo de sub-estados | Lo elabora el asistente y lo aprueba el solicitante; aún no existe | Gestión de proyecto |
| Reglas de visibilidad de NebulaPagination y NebulaCounterBadge | Delegadas al asistente; el solicitante las revisa dentro del checklist (DEC-045) | Asistente y Gestión de proyecto |

## 9. Relación con las secciones de las plantillas

EN-01 y EN-03: secciones 2 y 3 (AF-012, AF-011, DEC-025, DEC-027, DEC-050); EN-02: sección 2; EN-04: sección 1; EN-05 y EN-06: sección 6; EN-07: sección 4 (AF-011, Q-022); EN-08: sección 5; EN-09: sección 7; EN-10 y EN-11: DEC-004 a DEC-008, DEC-023; EN-12: riesgos abajo; EN-13: DEC-046, RN-006, RN-011, RN-012. Para RF: cada familia de FU-007 produce un feature; más features para los diez de mayor complejidad, para impresión y documento y para el trabajo transversal (checklist, catálogo de sub-estados, guías públicas, adopción por la demo, formatos regionales). La prioridad por categoría no tiene base.

## Datos extra para la redacción

### Paso a paso del proceso propuesto
Ver sección 5. Los redactores deben conservar quién, qué, en qué orden y para qué: (1) necesidad, (2) checklist obligatorio y, si DESIGN.md no cubre algo, ADR aprobado, (3) construcción agnóstica con nombre Nebula en inglés, (4) la aplicación persiste y el componente avisa, (5) pruebas y catálogo con matriz completa, (6) auditoría de «El desarrollador», (7) pull request con Changeset, (8) publicación desde CI tras aprobación, (9) adopción por la demo y guías públicas, (10) consumo por el generador. Ejemplo de NebulaCombobox arriba.

### Riesgos para el negocio y su consecuencia
1. El scope `@nebula` puede estar ocupado: habría que elegir otro nombre por ADR antes de publicar, y cambiarían los nombres de paquetes e importaciones del generador (DEC-006, RN-009). El responsable verifica y reserva; sin fecha.
2. Revisión técnica, EV-008: la nube solo verifica tipos y pruebas unitarias, no mutación ni pruebas de comportamiento, y la carpeta de escenarios está vacía; se podría creer validado lo que no lo está.
3. Revisión técnica, EV-007: solo 3 de 22 componentes y 3 servicios tienen pruebas; los 26 existentes deben llegar a 80 % y 60 % para cerrar la épica (DEC-046), y los nuevos se apoyan en una base poco protegida.
4. Revisión técnica, EV-003: el idioma está fijo en el código; sin diccionario previo, los nuevos heredarían el problema.
5. Revisión técnica, EV-005 y EV-010: carcasa, pestañas, barra superior y tabla no son reutilizables hoy; convertirlas en NebulaSidebar, NebulaTopbar, NebulaTabStrip, NebulaAppContainer y NebulaTable exige rediseñar cómo reciben datos, no solo moverlas, y la demo debe pasar a usarlas sin alias (DEC-049).
6. Revisión técnica, EV-009: sin catálogo, versionado ni capturas, hoy no hay forma automática de detectar cambios visuales ni publicar versiones controladas, y la matriz completa de capturas se exige en todos los componentes (DEC-042).
7. Revisión técnica, EV-002 y EV-004: densidad compacta y cifras alineadas no existen aún y afectan a los 26 existentes, no solo a los nuevos.
8. Volumen: 138 componentes, incluidos diez de alta complejidad con bibliotecas pesadas, sin plazo ni capacidad declarados; riesgo de no llegar con calidad al umbral y al presupuesto de rendimiento. Es inferencia; el solicitante aceptó que no hay plazo (DEC-032) y que los diez pueden ir al final (DEC-051).
9. Presupuesto de rendimiento sin consecuencia definida: si un punto de entrada supera 60 kB de JS o 10 kB de CSS (hasta 100 kB y 15 kB como ampliación), no está dicho si se bloquea la integración (DEC-030).
10. Checklist y catálogo de sub-estados aún no existen: mientras no estén aprobados, «cumplir el checklist» y «asignar sub-estados» no se pueden comprobar; los criterios dependen del asistente y de la aprobación del solicitante.
11. Aceptar un ADR que sustituya al 0006 no consta; DESIGN.md y las ADR pueden seguir diciendo cinco tonos y 44 px, y contradecir a la épica.
12. Persistencia fuera de la librería: si la aplicación consumidora no guarda ni envía, las funciones por defecto de los cinco componentes solo mostrarán estados sin efecto real (DEC-052).
13. Umbral como meta: mientras la línea base sea baja, el umbral no bloquea código antiguo (RN-006), aunque la épica exige los 26 en 80 % y 60 %.

### Consecuencia práctica de cada regla
- RN-001: sin ADR aprobado no se toca DESIGN.md; una necesidad de diseño espera la decisión del responsable.
- RN-002: un estado de negocio nunca trae color nuevo; se asigna a un sub-estado que cae en uno de los cuatro tonos; «borrador» es información y «cancelado» es error.
- RN-003: una columna de importes mal alineada o con cifras no tabulares es un defecto.
- RN-004: un componente sin modo compacto no se da por terminado.
- RN-005: renombrar un componente o un token obliga a un major y avisar al generador; la migración al prefijo Nebula es un cambio de nombres de API pública.
- RN-006: código nuevo con menos de 80 % o 60 % no cumple; el bloqueo efectivo llega más tarde.
- RN-007: una necesidad específica de un dominio no entra en la librería; se resuelve con props, slots o servicios en el generador.
- RN-008: sin Changeset, pull request y aprobación no hay publicación.
- RN-009: la primera publicación depende del scope.
- RN-010: ningún texto interno queda fijo en un idioma.
- RN-011: ante conflicto entre efecto visual y legibilidad, gana la legibilidad.
- RN-012: la lista de condiciones de «terminado» es el criterio de cierre de cada componente.
- RN-013: una biblioteca pesada nunca engorda la importación de un componente simple.
- RN-014: la librería funciona sin AnimateIcons.
- RN-015: los 26 existentes tienen trabajo pendiente aunque ya existan.
- RN-016: peticiones de RTL se rechazan en la v1; impresión y documento se atienden con sus componentes.
- DEC-035: un componente que no pase el checklist no se acepta, y no se discute caso por caso.
- DEC-052: el componente nunca envía ni guarda por sí mismo; solo muestra estados y avisa con eventos.
- DEC-057: un objetivo táctil menor de 24×24 px CSS (salvo la excepción por espaciado) no se acepta.

### Motivo de cada exclusión
- RTL: decidido fuera de la v1 por el solicitante (DEC-021); el motivo no consta en la nota.
- Motor generador, backend, autenticación y lógica de negocio: la librería es agnóstica y el generador vive en otro repositorio (DEC-003, RN-007).
- Cristal líquido y distorsiones costosas: no se justifica en la nota; la constitución lo excluye por rendimiento y legibilidad según su texto.
- Imitar la identidad de otro producto: la identidad es propia (FU-004).
- Quinto tono neutro: revertido por el solicitante («lo regresamos a 4», Q-017); los estados que no caben se resuelven con sub-estados (Q-029).
- 44 px como requisito: el solicitante consideró que fue un exceso y aplica el mínimo investigado de WCAG 2.2 (Q-032, DEC-057).
- Se queda en la demo: adaptadores de datos ficticios, vistas, datos de ejemplo y estado propio de la demo, porque son específicos de la demo (FU-007, sección E).

### Términos propios del negocio
Ver `trabajo/glosario.md`.

## Faltantes
- Quién propone y redacta los ADR hoy y quién es hoy «el encargado de turno» (no tiene nombre).
- Cómo se construye hoy una interfaz empresarial fuera del repositorio; no se dio un ejemplo de pantalla concreta.
- Prioridad por categoría, capacidad del equipo y presupuesto (DEC-032).
- Compatibilidad que se debe a terceros.
- Monedas y variante regional del español por defecto.
- Consecuencia de superar el presupuesto de rendimiento y equipo de referencia para los 60 fps.
- Navegadores móviles que cuentan como «móvil».
- Exenciones a la definición de terminado y alcance de «código modificado».
- Cómo se evita que el color sea el único canal de información en las gráficas.
- Catálogo de sub-estados (lo elabora el asistente) y checklist obligatorio (ídem).
- Reglas concretas de visibilidad de NebulaPagination y NebulaCounterBadge (delegadas).
- Resultado de la verificación del scope `@nebula`.
- Si se escribirá el ADR que sustituya al 0006 y se corregirán DESIGN.md y la constitución (cuatro tonos, 24×24 px, impresión y documento).



## 2. Glosario (texto íntegro de trabajo/glosario.md)

# Glosario de EPIC-2026-001

| Término | Definición | Fuente | Sinónimos o usos en conflicto |
|---|---|---|---|
| Nébula | Nombre del sistema de diseño y de la librería; también el nombre de una aplicación ficticia de demostración que no es el producto. | FU-001, FU-004 | Uso doble: sistema de diseño y app demo (AF-001). |
| Sistema de diseño | Lenguaje visual (neumorfismo, vidrio, geometría orgánica, movimiento SVG), tokens y componentes entregados como librería. | FU-003, FU-004 | |
| Biblia | Conjunto de documentos fuente de verdad del proyecto; DESIGN.md forma parte. | FU-001 | |
| DESIGN.md | Especificación visual, fuente de verdad del diseño; solo se enmienda tras un ADR aprobado por el responsable. | FU-003, RN-001 | |
| ADR | Registro de decisión de arquitectura o de diseño en `docs/adr/`; hay 18 aceptados. | FU-005 | |
| Enmienda | Cambio aprobado a DESIGN.md (A1 a A6 ya aplicadas). | FU-001, DEC-024 | |
| Constitución | Documento rector del proyecto: tenets, restricciones, calidad y alcance de la v1. | FU-004 | |
| Framework generador | Framework ERP, en otro repositorio, que genera interfaces desde metadatos (estilo XAF); único consumidor directo de la librería. | FU-001, DEC-003 | «framework generador de interfaces», «framework ERP». |
| Metadatos | Configuración que describe una pantalla y de la que el generador la construye; la librería no los conoce. | FU-001, RN-007 | |
| `@nebula/tokens` | Paquete con tokens CSS y estilos base, claro y oscuro. | FU-004 | |
| `@nebula/ui` | Paquete con componentes, gráficas, servicios y directivas. | FU-004 | |
| Token | Variable CSS de identidad visual (color, radio, sombra, densidad); su nombre es API pública. | FU-004, RN-005 | |
| Componente agnóstico | Componente que no conoce modelos de negocio y se controla con props, slots y servicios. | FU-004, RN-007 | |
| Componente de alto nivel | Patrón compuesto visual y genérico (tabla, formulario, carcasa). | DEC-017 | |
| Densidad cómoda / compacta | Dos modos de espaciado; la cómoda es la predeterminada y la compacta se controla con `--density`. | DEC-009, RN-004 | |
| Cifras tabulares | Números de ancho uniforme, alineados a la derecha en tablas. | DEC-011, RN-003 | |
| Neumorfismo | Relieve suave para lo interactivo. | FU-003 | |
| Vidrio (glassmorphism) | Superficies translúcidas con blur, solo para lo flotante. | FU-003 | |
| Diccionario inyectable | Mecanismo de textos traducibles de la librería; español por defecto, inglés incluido. | DEC-014, RN-010 | |
| Lucide / AnimateIcons | Registro base de iconos y su integración opcional con animación mediante `registerIcons()`. | DEC-013 | |
| WCAG 2.2 AA | Nivel de accesibilidad exigible como criterio de aceptación. | DEC-008 | |
| API pública | Props, eventos, slots, servicios, directivas y nombres de tokens; sujeta a versionado semántico. | DEC-018 | |
| Major / minor | Cambio mayor (rompe API pública) y cambio menor (ajusta valores de tokens o añade). | RN-005 | |
| Changeset | Declaración del impacto de un cambio que genera el changelog. | DEC-020 | |
| Pipeline | Cadena de verificación: tipos, muro de estilos (`theme-check`), Gherkin, pruebas, mutación y BDD en CI. | FU-001, FU-005 | |
| Línea base | Medida actual (≈13 % y ≈17 %) de la que se parte. | FU-001 | |
| Histoire | Catálogo documental de componentes con cada estado en claro y oscuro. | DEC-016 | |
| Punto de entrada | Importación de un componente suelto, sobre la que se mide el peso. | FU-004 | |
| Scope npm | Nombre `@nebula` que debe reservarse en npm antes de publicar. | DEC-006 | |
| EPIC-2026-001 | Identificador de la iniciativa, clasificada Complejo. | DEC-001, DEC-002 | |
| Responsable / solicitante | Gestión de proyecto (usuario de la sesión): solicita, decide, autoriza enmiendas y aprueba el checklist y el catálogo de sub-estados. | FU-001, DEC-028, DEC-035 | «el usuario», «responsable del proyecto». |
| Cuatro tonos | Éxito, información, advertencia y error; todo estado de negocio se asigna a uno mediante un sub-estado, con icono y texto. Revierte los cinco tonos del ADR 0006 (no hay tono neutro). | DEC-012, RN-002, Q-017 | Uso en conflicto: ADR 0006, constitución y la lista antigua dicen «cinco tonos». |
| Sub-estado | Estado de negocio concreto que se aplica a uno de los cuatro tonos; por ejemplo, borrador es información y cancelado es error. El catálogo completo lo elabora el asistente y lo aprueba el solicitante. | DEC-054, Q-029 | |
| Checklist obligatorio | Lista no negociable de criterios y métricas generales derivada de DESIGN.md que todo componente debe pasar; sustituye a un ADR por componente. | DEC-035, Q-009 | «criterios y checklists». |
| Prefijo Nebula | Todos los componentes se nombran con el prefijo Nebula en lugar de la N inicial, con el resto en inglés (NebulaButton en vez de NButton). | DEC-033, Q-023 | «N[Nombre]» en la lista antigua FU-002; la lista antigua ya no manda en los nombres. |
| Nebula[Contenedor] | Forma en que el solicitante expresó la convención: Nebula seguido del nombre en inglés del componente. | Q-023 | |
| NebulaAppContainer | Contenedor de aplicación: une barra lateral, barra superior y pestañas y añade espacios propios para el título y el contenedor de módulos; preconfigurado, con versión móvil. Es la fila 50, antes NWorkspace. | DEC-034, DEC-048 | NWorkspace (nombre retirado), «AppContainer». |
| Contenedor de módulos | Espacio del contenedor de aplicación donde se renderizan listas, dashboards y el resto de la aplicación. | DEC-034 | |
| Inventario aprobado | Lista de 138 componentes: 26 existentes, 100 de la lista, 10 de mayor complejidad y 2 de impresión y documento; manda en los nombres. | DEC-050, FU-007 | Lista antigua de 100 (FU-002). |
| De aquí | Componente que ya existe en `@nebula/ui` (los 26 existentes). | FU-007 | |
| De allá | Pieza que existe solo en la demo (`apps/demo`) y se convierte en componente de la librería; son diez y ya están contados dentro de los 100. | FU-007, DEC-050 | «migrados» frente a «nuevos». |
| Componentes existentes (26) | 22 componentes y 4 gráficas exportadas hoy por `@nebula/ui`, que se actualizan a la definición de terminado completa. | FU-001, EV-001, DEC-043 | EV-001 cuenta NebulaProvider dentro de los 22. |
| Lista aprobada (100) | Los 100 componentes de la lista aprobada completa, en nueve familias; incluye los diez «de allá». | DEC-047, DEC-050 | |
| Nivel de mayor complejidad (10) | NebulaGanttChart, NebulaResourceScheduler, NebulaOrgChart, NebulaRichTextEditor, NebulaFlowEditor, NebulaVirtualTable, NebulaPivotTable, NebulaWidgetBoard, NebulaCommandPalette y NebulaEditableLineGrid; dentro de la épica, en paralelo, pueden ir al final de la lista de pendientes. | DEC-031, DEC-051, FU-007 | Los nombres los propuso el asistente y se aprobaron con el inventario. |
| Complejidad alta (⚙) | Marca del inventario para componentes comparables a NebulaObjectPicker o NebulaModal. | FU-007 | |
| NebulaPrintView / NebulaDocumentViewer | Componentes propios de impresión (hoja de estilo de impresión e imprimir del navegador) y de visor de documentos con páginas. | DEC-053, FU-007 | |
| NebulaLightbox | Vista ampliada solo de imágenes. | DEC-040 | Antes «imagen o documento». |
| Paleta de comandos (NebulaCommandPalette) | Búsqueda de navegación y acciones, sin buscar registros (ADR 0018). | DEC-022, FU-007 | |
| Tablero de widgets (NebulaWidgetBoard) | Panel reorganizable solo en modo de edición explícito (ADR 0017). | DEC-022, FU-007 | |
| Rejilla de renglones editable | NebulaEditableLineGrid: líneas de factura u orden que se editan en la rejilla. | DEC-031, FU-007 | |
| Formatos regionales | Tres formatos base (México, Estados Unidos y Canadá) aplicables a todos los componentes con diferencia por país; México es el predeterminado; se extienden desde un JSON configurado por una propiedad o precargado por un comando. | DEC-038, DEC-056 | No son tres componentes. |
| Objetivo táctil mínimo | 24×24 px CSS (WCAG 2.2, criterio 2.5.8, nivel AA), con excepción por espaciado. | DEC-057 | Los 44 px dejaron de ser requisito. |
| Presupuesto de rendimiento | Por punto de entrada: JS ≤ 60 kB y CSS ≤ 10 kB gzip como base, ampliable hasta 100 kB y 15 kB; 60 fps de referencia. No se definió la consecuencia de superarlo ni el equipo de referencia. | DEC-019, DEC-030 | |
| Cobertura / mutación | Porcentaje de código probado y de mutantes detectados; umbrales 80 % y 60 % sobre lo nuevo o modificado y en los 26 existentes. | RN-006, DEC-046 | |
| Matriz de capturas | Capturas en claro y oscuro, cómodo y compacto y movimiento reducido, exigidas en todos los componentes. | DEC-042 | «regresión visual», «capturas». |
| Regresión visual | Pruebas de capturas con Playwright que fallan si un componente cambia sin aprobación. | DEC-016 | |
| El desarrollador | Rol, no persona, que ejecuta la auditoría de accesibilidad automática y manual. | DEC-055, Q-030 | |
| Persistencia en la aplicación | La aplicación que usa los componentes envía, guarda y persiste los datos; los componentes solo muestran estados y avisan con eventos. | DEC-052, Q-027 | |
| Guías y manuales públicos | Documentación en este repositorio para que cualquier usuario arme componentes tras la publicación. | DEC-036 | |
| Desktop first | Diseño que parte de escritorio; en móvil lo que no quepa va a pantalla completa o en ventana emergente en contenedores pequeños. | DEC-039 | |
| Encargado de turno | Programador que hoy se ocupa de los cambios de componentes en el código legado; sin nombre definido. | AF-011, Q-022 | |



## 3. Investigación del código con estados (texto íntegro de trabajo/investigacion_codigo.md)

# Investigación de código EPIC-2026-001

Repositorio: /home/mrendon/Documentos/Winter SaaS Framework. Rama `main`, revisión `e28eeebdfa6df81a13ba6ef74e3675f315714914`. Solo lectura; no se ejecutó nada. Todas las afirmaciones son categoría B (sistema actual); una lectura de código no demuestra uso en producción.

| Afirmación | Estado | Evidencia |
|---|---|---|
| 1. 22 componentes y 4 gráficas exportados | CORROBORADA | EV-001 |
| 2. Sin densidad compacta (`--density`) | PARCIAL | EV-002 |
| 3. Textos fijos en español, sin diccionario | CORROBORADA | EV-003 |
| 4. Sin cifras tabulares | PARCIAL | EV-004 |
| 5. Carcasa y tabla de proyectos en la demo | CORROBORADA | EV-005 |
| 6. Tema en la librería, `storageKey`, `registerIcons` | CORROBORADA | EV-006 |
| 7. Pruebas existentes y línea base | PARCIAL | EV-007 |
| 8. Pipeline activo | PARCIAL | EV-008 |
| 9. Sin Histoire, Changesets ni capturas Playwright | PARCIAL | EV-009 |
| 10. Dependencia de la carcasa respecto a la demo | CORROBORADA | EV-010 |

## Detalle

**1 (EV-001).** `packages/ui/src/index.ts` líneas 7-28 exporta 22 componentes (NebulaProvider, NButton, NIcon, NLoader, NBadge, NAvatar, NAvatarStack, NProgress, NSkeleton, NCard, NField, NSelect, NDatePicker, NObjectPicker, NSwitch, NCheckbox, NSegmented, NModal, FloatingBar, GlassMenu, ToastHost, TooltipHost) y 4 gráficas (AreaChart, BarChart, DonutChart, Sparkline). Limitación: no se compiló. No se cotejó el texto de `docs/catalog/ui-components.md`.

**2 (EV-002).** Búsqueda de `density` en `packages/` y `apps/demo/src`: sin resultados. Limitación: ausencia de hallazgo no prueba inexistencia; los componentes tienen tamaños (`size`) que no se evaluaron como densidad.

**3 (EV-003).** `NDatePicker.vue` usa `es-MX` fijo (líneas 21, 22, 77) y textos "Elegir fecha", "Hoy", "Borrar", "Mes anterior/siguiente". `NObjectPicker.vue`: "Sin selección", "Buscar…", "Cancelar", "Aplicar selección". `ToastHost.vue`: "Notificaciones", "Cerrar notificación". `NLoader.vue`: etiqueta por defecto "Cargando". `GlassMenu.vue`: "Menú". `NField.vue`: no se halló texto visible fijo. No hay diccionario i18n. Limitación: no se leyeron los 22 componentes completos.

**4 (EV-004).** Sin `tabular`, `tabular-nums` ni `font-variant-numeric` en `packages/` ni `apps/demo/src`. Limitación: igual que EV-002.

**5 (EV-005).** `apps/demo/src/components/layout/` contiene AppSidebar, NavNode, TabStrip, AppTopbar, navTree.ts. La tabla `table.tbl` está en `apps/demo/src/views/ProjectsView.vue` línea 137. Ninguno se exporta desde `@nebula/ui`.

**6 (EV-006).** `packages/ui/src/stores/theme.ts`: `theme` reactivo (mode, hue 158, motion), `initTheme({storageKey})` con clave por defecto `nebula`, `applyTheme`, `toggleTheme`. `registerIcons` en `packages/ui/src/icons/index.ts` línea 33. `plugin.ts` documenta `app.use(NebulaUI, { theme: { storageKey } })`.

**7 (EV-007).** `packages/ui/tests/components.test.ts`: NButton (3 pruebas), NAvatar (1), NField (2). `stores.test.ts`: notify (3), menú (1), tema (2). Sin pruebas: 19 de 22 componentes, gráficas, tooltip, ctx, pointer, useMedia, icons. Config: `vitest.config.ts` (jsdom, cobertura v8 sobre stores, utils y componentes); el script `test` ya corre con `--coverage`. Línea base numérica NO_VERIFICADA: no se ejecutó.

**8 (EV-008).** `pipeline.json`: build (typecheck), theme-check, gherkin, unit y mutation sin `enabled:false`; bdd `enabled:true` nivel CI. Desactivadas: format, arch, integration, e2e, docdrift. `.github/workflows/quality-gate.yml` solo corre `npm ci`, `typecheck` y `npm test -w @nebula/ui`. `tests/features` y `tests/steps` están vacíos. Mutation (`stryker-config.json`) solo muta `stores/` y `utils/`, umbral `break: 0`.

**9 (EV-009).** Sin menciones en los `package.json` y sin carpetas `.changeset` o `.histoire`. Existe `.playwright-mcp/` con capturas sueltas (no es configuración). `pipeline.json` tiene la etapa e2e con Playwright deshabilitada.

**10 (EV-010).**
- `NavNode.vue`: casi autónomo (props y eventos); solo importa `NIcon` y el tipo `NavItem` de `navTree.ts`; el menú contextual tiene textos fijos ("Abrir", "Contraer grupo").
- `AppSidebar.vue`: depende de `stores/ui`, `stores/workspace` (`ws`, `openView`), `stores/filters` y de `navTree.ts` (árbol con textos de la demo: Inicio, Proyectos, etc.).
- `TabStrip.vue`: depende por completo de `stores/workspace` (`ws`, `activate`, `closeTab`, `toggleGroup`, `visibleTabs`, `closeOthers`, `closeRight`, `childrenOf`).
- `AppTopbar.vue`: el más acoplado; usa `stores/ui`, `stores/workspace` y `data/mock` (proyectos, clientes, usuario, actividad, estados) y `utils/format`.
- Conclusión: NavNode es el más fácil de extraer; TabStrip y AppTopbar requieren cambiar el estado compartido por props/eventos y retirar los datos de ejemplo. Limitación: solo imports; no se midió el acoplamiento en plantilla/estilos.

## Riesgos de la revisión técnica

1. **La automatización de calidad en la nube es más pobre que la local (EV-008).** La revisión automática del servidor solo verifica tipos y pruebas unitarias; no corre las pruebas de comportamiento ni la de mutación aunque el pipeline las declare. Además la carpeta de escenarios está vacía. Se podría creer que el comportamiento está validado cuando no lo está.
2. **La mayor parte de lo existente no tiene pruebas (EV-007).** Solo 3 de 22 componentes y 3 servicios están probados. Los 100 componentes nuevos se apoyarán en una base poco protegida: cualquier cambio a esos componentes puede romper cosas sin aviso.
3. **El idioma está fijado en el código (EV-003).** Cambiar a otro idioma o formato de fecha exige tocar cada componente; mientras no exista un diccionario, los 100 componentes nuevos heredarán el mismo problema si no se decide antes.
4. **Las piezas más visibles (barra lateral, pestañas, barra superior, tabla) no son reutilizables hoy (EV-005, EV-010).** Convertirlas en componentes de la librería implica rediseñar cómo reciben sus datos; no es solo moverlas de carpeta.
5. **No hay herramientas de catálogo visual, versionado ni capturas (EV-009).** Hoy no hay forma automática de detectar cambios visuales ni de publicar versiones controladas.
6. **Densidad y cifras alineadas aún no existen (EV-002, EV-004).** Son requisitos nuevos que afectan a los 22 componentes existentes, no solo a los nuevos.

## Faltantes

- Línea base de pruebas y cobertura: NO_VERIFICADA (no se ejecutó nada).
- Cotejo del texto de `docs/catalog/ui-components.md` con el índice: NO_VERIFICADA.
- Contenido íntegro de NField, NSelect, NModal y los demás componentes para textos fijos: NO_VERIFICADA.
- Estado de ejecución del pipeline en CI real: NO_VERIFICADA.
- Se asumió que una etapa sin `enabled` está activa.

Sin discrepancias con el negocio en esta revisión: ninguna afirmación quedó CONTRADICHA. Matiz relevante: bdd figura habilitado pero sin escenarios y sin ejecutarse en el flujo de CI hallado (EV-008).



## 4. Decisiones confirmadas (DEC)

- **DEC-001** [CONFIRMADA]
  - contenido: El ID de la iniciativa es EPIC-2026-001.
  - fuente: FU-001
  - responsable: Gestión de proyecto (usuario de la sesión)
- **DEC-002** [CONFIRMADA]
  - contenido: La clasificación de la iniciativa es Complejo.
  - fuente: FU-001
  - responsable: Gestión de proyecto (usuario de la sesión)
- **DEC-003** [CONFIRMADA]
  - contenido: Este repositorio es solo el sistema de diseño. El framework generador vive en otro repositorio y es el único consumidor directo de la librería.
  - fuente: FU-001
  - responsable: Gestión de proyecto (usuario de la sesión)
- **DEC-004** [CONFIRMADA]
  - contenido: Los paquetes (@nebula/tokens y @nebula/ui) se publican en el registro npm público.
  - fuente: FU-001
  - responsable: Gestión de proyecto (usuario de la sesión)
- **DEC-005** [CONFIRMADA]
  - contenido: Licencia MIT.
  - fuente: FU-001
  - responsable: Gestión de proyecto (usuario de la sesión)
- **DEC-006** [CONFIRMADA]
  - contenido: El nombre de publicación debe ser el scope @nebula. El responsable se comprometió a verificar y reservar ese scope en npm (acción pendiente suya, sin fecha). Si estuviera ocupado se elegiría otro nombre mediante un ADR antes de la primera publicación; cambiaría el nombre de los paquetes y de las importaciones del generador.
  - fuente: FU-001
  - responsable: Gestión de proyecto (usuario de la sesión)
- **DEC-007** [CONFIRMADA]
  - contenido: Navegadores soportados: evergreen modernos (últimas dos versiones de Chrome, Edge, Firefox y Safari).
  - fuente: FU-001
  - responsable: Gestión de proyecto (usuario de la sesión)
- **DEC-008** [CONFIRMADA]
  - contenido: La accesibilidad verificable es WCAG 2.2 nivel AA; es obligatoria, no una preferencia.
  - fuente: FU-001
  - responsable: Gestión de proyecto (usuario de la sesión)
- **DEC-009** [CONFIRMADA]
  - contenido: Densidad: cómoda como predeterminada y modo compacto adicional.
  - fuente: FU-001
  - responsable: Gestión de proyecto (usuario de la sesión)
- **DEC-010** [CONFIRMADA]
  - contenido: Los cambios de diseño se registran con un ADR y, tras su aprobación, se enmienda DESIGN.md; solo el usuario (responsable del proyecto) autoriza esas enmiendas.
  - fuente: FU-001
  - responsable: Gestión de proyecto (usuario de la sesión)
- **DEC-011** [CONFIRMADA]
  - contenido: Cifras: números tabulares y alineados a la derecha.
  - fuente: FU-001
  - responsable: Gestión de proyecto (usuario de la sesión)
- **DEC-012** [CONFIRMADA]
  - contenido: Estados de negocio: se mapean a los cuatro tonos (éxito, información, advertencia, error) con icono y texto; la librería no añade colores. Esto revierte los cinco tonos del ADR 0006 por decisión del 2026-12-02 (respuesta a Q-017: «lo regresamos a 4»); cómo se muestran los estados que no son ninguno de los cuatro queda en la sub-pregunta Q-029.
  - fuente: FU-006
  - responsable: Gestión de proyecto (usuario de la sesión)
- **DEC-013** [CONFIRMADA]
  - contenido: Iconografía: Lucide como base y AnimateIcons como integración opcional.
  - fuente: FU-001
  - responsable: Gestión de proyecto (usuario de la sesión)
- **DEC-014** [CONFIRMADA]
  - contenido: Internacionalización: diccionario inyectable, español por defecto e inglés incluido.
  - fuente: FU-001
  - responsable: Gestión de proyecto (usuario de la sesión)
- **DEC-015** [CONFIRMADA]
  - contenido: Umbrales de calidad: 80 % de cobertura y 60 % de mutación sobre el código nuevo o modificado.
  - fuente: FU-001
  - responsable: Gestión de proyecto (usuario de la sesión)
- **DEC-016** [CONFIRMADA]
  - contenido: Documentación y regresión visual: catálogo con Histoire y pruebas de capturas con Playwright.
  - fuente: FU-001
  - responsable: Gestión de proyecto (usuario de la sesión)
- **DEC-017** [CONFIRMADA]
  - contenido: Alcance entre repositorios: los componentes de alto nivel visuales y genéricos (tabla, formulario, carcasa) pertenecen a este repositorio y se controlan solo con props, slots y servicios.
  - fuente: FU-001
  - responsable: Gestión de proyecto (usuario de la sesión)
- **DEC-018** [CONFIRMADA]
  - contenido: La API pública está sujeta a versionado semántico: props, eventos, slots y nombres de tokens CSS. Los valores de los tokens pueden ajustarse sin cambio mayor.
  - fuente: FU-001
  - responsable: Gestión de proyecto (usuario de la sesión)
- **DEC-019** [CONFIRMADA]
  - contenido: Rendimiento: presupuesto medible de peso y fluidez, con límites por punto de entrada (valores exactos por calibrar, ver DEC-030).
  - fuente: FU-001
  - responsable: Gestión de proyecto (usuario de la sesión)
- **DEC-020** [CONFIRMADA]
  - contenido: Proceso de entrega: commits convencionales, Changesets y publicación desde CI tras aprobación.
  - fuente: FU-001
  - responsable: Gestión de proyecto (usuario de la sesión)
- **DEC-021** [CONFIRMADA]
  - contenido: Fuera de la versión 1: escritura de derecha a izquierda (RTL). La impresión y el documento ya no quedan fuera: entran como componentes propios (DEC-053).
  - fuente: FU-008
  - responsable: Gestión de proyecto (usuario de la sesión)
- **DEC-022** [CONFIRMADA]
  - contenido: Dentro de la versión 1, aunque requieren más trabajo: Gantt y planeación, editor de texto enriquecido, editor de flujos, tablero de widgets y paleta de comandos.
  - fuente: FU-001
  - responsable: Gestión de proyecto (usuario de la sesión)
- **DEC-023** [CONFIRMADA]
  - contenido: Dependencias externas pesadas: todo vive en @nebula/ui (un solo paquete, elegido por el usuario).
  - fuente: FU-001
  - responsable: Gestión de proyecto (usuario de la sesión)
- **DEC-024** [CONFIRMADA]
  - contenido: Las enmiendas A1 a A6 a DESIGN.md (densidad, cifras, estados, iconografía, widgets en modo de edición y paleta de comandos) fueron autorizadas por el usuario y ya están aplicadas.
  - fuente: FU-001
  - responsable: Gestión de proyecto (usuario de la sesión)
- **DEC-025** [CONFIRMADA]
  - contenido: El usuario pidió una lista de 100 componentes nuevos, enlistados y con lo que hacen, del mismo nivel de complejidad que los actuales. Es el detonante de esta iniciativa junto con DEC-026 (resultado en FU-002).
  - fuente: FU-001
  - responsable: Gestión de proyecto (usuario de la sesión)
- **DEC-026** [CONFIRMADA]
  - contenido: Hay que actualizar los 26 componentes existentes para que cumplan los mismos requisitos comunes (densidad compacta, textos traducibles, cifras tabulares, estados sobre cuatro tonos, pruebas hasta el umbral y documentación).
  - fuente: FU-008
  - responsable: Gestión de proyecto (usuario de la sesión)
- **DEC-027** [CONFIRMADA]
  - contenido: El usuario quiere extraer los documentos de entendimiento y requerimientos de lo planeado para luego ingerirlos con /bossdream-project.
  - fuente: FU-001
  - responsable: Gestión de proyecto (usuario de la sesión)
- **DEC-028** [CONFIRMADA]
  - contenido: Gestión de proyecto (usuario de la sesión) es a la vez solicitante, decisor y único autorizador de enmiendas de diseño de la iniciativa; la nota no nombra a otro aprobador ni a un preparador distinto.
  - fuente: FU-001
  - responsable: Gestión de proyecto (usuario de la sesión)
- **DEC-029** [CONFIRMADA]
  - contenido: Barra lateral, barra superior y pestañas son componentes de la librería (no una mera migración) y el conteo es 100 componentes nuevos más los que ya hay o habría; se necesita además el contenedor de aplicación AppContainer. Alias o renombres y adopción por la demo quedan en las sub-preguntas Q-023 y Q-024.
  - fuente: FU-006
  - responsable: Gestión de proyecto (usuario de la sesión)
- **DEC-030** [CONFIRMADA]
  - contenido: Presupuesto de rendimiento por punto de entrada, aprobado: JS ≤ 60 kB y CSS ≤ 10 kB gzip como base, pudiendo extenderse hasta 100 kB de JS y 15 kB de CSS; 60 fps como referencia. No se definió la consecuencia de superarlo ni el equipo de referencia.
  - fuente: FU-006
  - responsable: Gestión de proyecto (usuario de la sesión)
- **DEC-031** [CONFIRMADA]
  - contenido: Esta épica incluye todo el nivel de mayor complejidad: Gantt, agenda de recursos, organigrama, editor de texto enriquecido, editor de flujos, tabla virtualizada, tabla dinámica, tablero de widgets, paleta de comandos y rejilla de renglones editable. El orden y la descripción funcional quedan en la sub-pregunta Q-026.
  - fuente: FU-006
  - responsable: Gestión de proyecto (usuario de la sesión)
- **DEC-032** [CONFIRMADA]
  - contenido: El orden de entrega puede variar: varios componentes se desarrollan al mismo tiempo y se prueban en una sola ronda; no hay plazo ni límite de esfuerzo.
  - fuente: FU-006
  - responsable: Gestión de proyecto (usuario de la sesión)
- **DEC-033** [CONFIRMADA]
  - contenido: Toda la nomenclatura de componentes es en inglés y lleva el prefijo Nebula en lugar de la N inicial.
  - fuente: FU-008
  - responsable: Gestión de proyecto (usuario de la sesión)
- **DEC-034** [CONFIRMADA]
  - contenido: Se necesita un componente contenedor de aplicación (NebulaAppContainer) con espacios exclusivos para la barra lateral, las pestañas, el título y el contenedor de módulos donde se renderizan listas, dashboards y el resto de la aplicación; preconfigurado para que todo quede conectado con solo juntar componentes de Vue.
  - fuente: FU-008
  - responsable: Gestión de proyecto (usuario de la sesión)
- **DEC-035** [CONFIRMADA]
  - contenido: Todo componente debe pasar un checklist obligatorio y no negociable, derivado de DESIGN.md con métricas generales; un componente que no esté en DESIGN.md puede incluirse si cumple los requerimientos. El asistente elabora los criterios y el checklist y el solicitante los aprueba.
  - fuente: FU-006
  - responsable: Gestión de proyecto (usuario de la sesión)
- **DEC-036** [CONFIRMADA]
  - contenido: Tras publicarse, cualquier usuario podrá armar componentes siguiendo las guías y manuales generados en este repositorio; el usuario final hoy es el generador futuro de formularios y ERP.
  - fuente: FU-006
  - responsable: Gestión de proyecto (usuario de la sesión)
- **DEC-037** [CONFIRMADA]
  - contenido: NFileUpload, NCombobox (búsqueda asíncrona), NColumnChooser, NAutosaveIndicator y NCommentThread (adjuntos) incluyen sus funciones por defecto, con opción de desactivarlas; el componente de formulario sanitiza datos básicos por defecto.
  - fuente: FU-006
  - responsable: Gestión de proyecto (usuario de la sesión)
- **DEC-038** [CONFIRMADA]
  - contenido: Formatos regionales: tres formatos base (México, Estados Unidos y Canadá), extensibles desde un JSON configurado por una propiedad del componente, con México como valor por defecto, o mediante un comando que precargue el JSON.
  - fuente: FU-008
  - responsable: Gestión de proyecto (usuario de la sesión)
- **DEC-039** [CONFIRMADA]
  - contenido: En móvil, lo que no quepa en ventanas o contenedores más pequeños se muestra en pantalla completa (o en una ventana emergente en contenedores pequeños); el diseño es desktop first.
  - fuente: FU-006
  - responsable: Gestión de proyecto (usuario de la sesión)
- **DEC-040** [CONFIRMADA]
  - contenido: La impresión y el documento tienen cada uno su propio componente; NebulaLightbox queda para imágenes (resuelve la tensión con DEC-021).
  - fuente: FU-008
  - responsable: Gestión de proyecto (usuario de la sesión)
- **DEC-041** [CONFIRMADA]
  - contenido: Las gráficas son totalmente personalizables: más de 5 colores y más puntos, cada uno con su propio color.
  - fuente: FU-006
  - responsable: Gestión de proyecto (usuario de la sesión)
- **DEC-042** [CONFIRMADA]
  - contenido: Se exige la matriz completa de capturas (claro y oscuro, cómodo y compacto, movimiento reducido) en todos los componentes.
  - fuente: FU-006
  - responsable: Gestión de proyecto (usuario de la sesión)
- **DEC-043** [CONFIRMADA]
  - contenido: Los 26 componentes existentes deben cumplir la definición de terminado completa.
  - fuente: FU-006
  - responsable: Gestión de proyecto (usuario de la sesión)
- **DEC-044** [CONFIRMADA]
  - contenido: Los detalles de NTable, NPagination y NQueryBuilder (paginación, selección múltiple, acciones por fila, encabezados, grupos Y/O anidados) quedan aprobados como decisión visual, sujetos al checklist obligatorio (DEC-035).
  - fuente: FU-006
  - responsable: Gestión de proyecto (usuario de la sesión)
- **DEC-045** [CONFIRMADA]
  - contenido: Las reglas de visibilidad de NPagination y NCounterBadge se delegan al asistente: la que más se ajuste a buenas prácticas de código y accesibilidad. El solicitante revisará el resultado dentro del checklist.
  - fuente: FU-006
  - responsable: Gestión de proyecto (usuario de la sesión)
- **DEC-046** [CONFIRMADA]
  - contenido: Cierre de la épica: número de componentes entregados, 80 % de cobertura y 60 % de mutación en los 26 existentes, auditoría WCAG 2.2 AA pasada y presupuesto de rendimiento cumplido, por igual. El consumo real por el generador se verifica en otro plan.
  - fuente: FU-006
  - responsable: Gestión de proyecto (usuario de la sesión)
- **DEC-047** [CONFIRMADA]
  - contenido: La lista de 100 componentes está aprobada completa.
  - fuente: FU-006
  - responsable: Gestión de proyecto (usuario de la sesión)
- **DEC-048** [CONFIRMADA]
  - contenido: Determinación del asistente, pedida por el solicitante: NWorkspace (fila 50) y el contenedor de aplicación del solicitante son el mismo componente; se llama NebulaAppContainer, une barra lateral, barra superior y pestañas, y añade espacios propios para el título y el contenedor de módulos.
  - fuente: FU-008
  - responsable: Gestión de proyecto (usuario de la sesión)
- **DEC-049** [CONFIRMADA]
  - contenido: La demostración elimina sus copias locales y usa los nuevos componentes en todo (barra lateral, pestañas, barra superior, tabla, formulario); no hay alias, se usan los nombres reales.
  - fuente: FU-008
  - responsable: Gestión de proyecto (usuario de la sesión)
- **DEC-050** [CONFIRMADA]
  - contenido: El inventario completo (versión 2, 138 componentes: 26 existentes, 100 de la lista, 10 de mayor complejidad y 2 de impresión y documento) está aprobado.
  - fuente: FU-008
  - responsable: Gestión de proyecto (usuario de la sesión)
- **DEC-051** [CONFIRMADA]
  - contenido: Los diez elementos de mayor complejidad se construyen en paralelo con los 100 y pueden ir al final de la lista de pendientes, pero dentro de la misma lista.
  - fuente: FU-008
  - responsable: Gestión de proyecto (usuario de la sesión)
- **DEC-052** [CONFIRMADA]
  - contenido: La aplicación que usa los componentes envía, guarda y persiste los datos; NFileUpload, NCombobox, NColumnChooser, NAutosaveIndicator y NCommentThread solo muestran estados y avisan con eventos.
  - fuente: FU-008
  - responsable: Gestión de proyecto (usuario de la sesión)
- **DEC-053** [CONFIRMADA]
  - contenido: NebulaPrintView y NebulaDocumentViewer son componentes propios, uno para impresión y uno para documento; NebulaLightbox queda para imágenes.
  - fuente: FU-008
  - responsable: Gestión de proyecto (usuario de la sesión)
- **DEC-054** [CONFIRMADA]
  - contenido: Los estados de negocio se mapean a sub-estados que se aplican a los cuatro tonos (por ejemplo borrador es información y cancelado es error). El catálogo completo lo elabora el asistente y lo aprueba el solicitante.
  - fuente: FU-008
  - responsable: Gestión de proyecto (usuario de la sesión)
- **DEC-055** [CONFIRMADA]
  - contenido: La auditoría de accesibilidad, automática y manual, la ejecuta «El desarrollador», rol y no persona.
  - fuente: FU-008
  - responsable: Gestión de proyecto (usuario de la sesión)
- **DEC-056** [CONFIRMADA]
  - contenido: Los tres formatos regionales base son México, Estados Unidos y Canadá, aplicables a todos los componentes con diferencia por país; México es el valor por defecto.
  - fuente: FU-008
  - responsable: Gestión de proyecto (usuario de la sesión)
- **DEC-057** [CONFIRMADA]
  - contenido: El tamaño mínimo del objetivo táctil es el mínimo de WCAG 2.2 (criterio 2.5.8, nivel AA): 24×24 píxeles CSS, con la excepción por espaciado; los 44 px dejan de ser un requisito de aceptación.
  - fuente: FU-008
  - responsable: Gestión de proyecto (usuario de la sesión)


## 5. Reglas de negocio (RN) completas

- **RN-001** [CONFIRMADA]
  - contenido: Gobierno del diseño por ADR.
  - condicion: Cuando el sistema necesita algo que DESIGN.md no cubre o hay que cambiar el diseño.
  - consecuencia: Se escribe un ADR, el responsable lo aprueba y solo entonces se enmienda DESIGN.md; sin aprobación no se enmienda y la implementación nunca modifica DESIGN.md para justificarse (las ambigüedades se anotan en DEMO-NOTES.md).
  - excepciones: Ninguna indicada.
  - ejemplo: Las enmiendas A1 a A6 (densidad, cifras, estados, iconografía, widgets, paleta de comandos) siguieron este camino.
  - dueno: Gestión de proyecto (usuario de la sesión)
  - fuente: FU-001
  - apartados: ["EN-09"]
  - relaciones: ["DEC-010", "DEC-024"]
  - preguntas: ["Q-009", "Q-010", "Q-017"]
- **RN-002** [CONFIRMADA]
  - contenido: Estados de negocio sobre cuatro tonos.
  - condicion: Cuando un componente o una aplicación muestra un estado de negocio.
  - consecuencia: El estado se asigna a uno de los cuatro tonos (éxito, información, advertencia, error), mediante sub-estados (por ejemplo, borrador es información y cancelado es error), y se distingue por icono y texto además del color; la librería no añade colores y cada aplicación define su mapeo.
  - excepciones: Ninguna indicada.
  - ejemplo: Una orden «pagada» puede mapearse a éxito con icono y la palabra Pagada.
  - dueno: Gestión de proyecto (usuario de la sesión)
  - fuente: FU-006
  - apartados: ["EN-09"]
  - relaciones: ["DEC-012"]
  - preguntas: ["Q-029"]
- **RN-003** [CONFIRMADA]
  - contenido: Cifras tabulares y a la derecha.
  - condicion: Cuando se muestran importes, cantidades o porcentajes.
  - consecuencia: Se usan números tabulares y, en tablas, se alinean a la derecha.
  - excepciones: Ninguna indicada.
  - ejemplo: Una columna de importes de NTable alineada a la derecha con cifras tabulares.
  - dueno: Gestión de proyecto (usuario de la sesión)
  - fuente: FU-001
  - apartados: ["EN-09"]
  - relaciones: ["DEC-011"]
- **RN-004** [CONFIRMADA]
  - contenido: Densidad cómoda y compacta.
  - condicion: Cuando se entrega un componente nuevo o actualizado.
  - consecuencia: Debe funcionar en densidad cómoda (predeterminada) y en modo compacto; un componente que no soporte ambos no se considera terminado.
  - excepciones: Ninguna indicada.
  - ejemplo: Tablas y formularios reducen alturas y espaciados en modo compacto.
  - dueno: Gestión de proyecto (usuario de la sesión)
  - fuente: FU-004
  - apartados: ["EN-09"]
  - relaciones: ["DEC-009"]
- **RN-005** [CONFIRMADA]
  - contenido: Versionado semántico de la API pública.
  - condicion: Cuando un cambio altera props, eventos, slots, servicios, directivas o nombres de tokens CSS.
  - consecuencia: Es un cambio mayor (major). Un ajuste solo de valores de tokens (colores, sombras) puede ir en un cambio menor (minor).
  - excepciones: Ninguna indicada.
  - ejemplo: Renombrar un token CSS obliga a publicar un major; cambiar el valor de un color, un minor.
  - dueno: Gestión de proyecto (usuario de la sesión)
  - fuente: FU-001
  - apartados: ["EN-09", "EN-11"]
  - relaciones: ["DEC-018"]
- **RN-006** [CONFIRMADA]
  - contenido: Umbrales de calidad.
  - condicion: Cuando se escribe o modifica código.
  - consecuencia: Debe alcanzar 80 % de cobertura y 60 % de mutación sobre lo nuevo o modificado. La línea base actual (≈13 % y ≈17 %) se sube gradualmente y el bloqueo por umbral se activa cuando la línea base lo permita; hasta entonces el umbral es meta y no bloqueo para código antiguo.
  - excepciones: Código antiguo mientras la línea base sea baja.
  - ejemplo: Un componente nuevo con 75 % de cobertura no cumple el umbral; con 80 % y 60 % de mutación sí.
  - dueno: Gestión de proyecto (usuario de la sesión)
  - fuente: FU-004
  - apartados: ["EN-09", "EN-12", "EN-13"]
  - relaciones: ["DEC-015"]
- **RN-007** [CONFIRMADA]
  - contenido: Componentes agnósticos del dominio.
  - condicion: Cuando un componente (incluidos los de alto nivel: tabla, formulario, carcasa) se diseña o se genera.
  - consecuencia: Pertenece a este repositorio, no conoce modelos de negocio ni metadatos y se controla solo con props, slots y servicios; lo específico del dominio vive en el framework generador.
  - excepciones: Ninguna indicada.
  - ejemplo: NTable recibe columnas y filas por props; no sabe qué es una factura.
  - dueno: Gestión de proyecto (usuario de la sesión)
  - fuente: FU-001
  - apartados: ["EN-05", "EN-09"]
  - relaciones: ["DEC-017", "DEC-003"]
- **RN-008** [CONFIRMADA]
  - contenido: Entrega y publicación.
  - condicion: Cuando un cambio está listo para integrarse o publicarse.
  - consecuencia: Se usan commits convencionales y un Changeset que declara el impacto; entra a main por pull request con el pipeline en verde (main protegida); la publicación en npm ocurre desde CI solo tras aprobación.
  - excepciones: Ninguna indicada.
  - ejemplo: Un cambio sin Changeset ni pipeline en verde no se publica.
  - dueno: Gestión de proyecto (usuario de la sesión)
  - fuente: FU-001
  - apartados: ["EN-08"]
  - relaciones: ["DEC-020", "AF-009"]
- **RN-009** [CONFIRMADA]
  - contenido: Nombre de publicación.
  - condicion: Si el scope @nebula está ocupado en npm.
  - consecuencia: Se elige otro nombre mediante un ADR antes de la primera publicación.
  - excepciones: Si está libre, el responsable lo reserva (acción pendiente suya).
  - ejemplo: Pendiente de verificación; no hay resultado todavía.
  - dueno: Gestión de proyecto (usuario de la sesión)
  - fuente: FU-001
  - apartados: ["EN-10", "EN-12"]
  - relaciones: ["DEC-006"]
- **RN-010** [CONFIRMADA]
  - contenido: Textos traducibles.
  - condicion: Cuando un componente muestra un texto propio de la librería.
  - consecuencia: El texto sale de un diccionario inyectable, con español por defecto e inglés incluido; los textos del dominio los aporta el framework generador.
  - excepciones: Ninguna indicada.
  - ejemplo: Un «Guardar» de NFormActions se traduce al cambiar el diccionario a inglés.
  - dueno: Gestión de proyecto (usuario de la sesión)
  - fuente: FU-001
  - apartados: ["EN-09"]
  - relaciones: ["DEC-014"]
- **RN-011** [CONFIRMADA]
  - contenido: Accesibilidad como criterio de aceptación.
  - condicion: Cuando se acepta un componente o una versión publicada.
  - consecuencia: Debe cumplir WCAG 2.2 AA (auditoría automática y revisión manual antes de cada versión publicada); ante un conflicto entre un efecto visual y la legibilidad prevalece la legibilidad; el movimiento se reduce con movimiento reducido.
  - excepciones: Ninguna indicada.
  - ejemplo: Un control de solo icono sin etiqueta accesible no se acepta.
  - dueno: Gestión de proyecto (usuario de la sesión)
  - fuente: FU-004
  - apartados: ["EN-09", "EN-13"]
  - relaciones: ["DEC-008"]
- **RN-012** [CONFIRMADA]
  - contenido: Definición de terminado de un componente nuevo.
  - condicion: Cuando se entrega un componente nuevo.
  - consecuencia: Se considera terminado solo con pruebas, todos sus estados (reposo, hover, presionado, foco, deshabilitado y carga si aplica), versión clara y oscura, modo cómodo y compacto, comportamiento móvil, movimiento reducido, textos traducibles, documentación en Histoire con capturas Playwright y presupuesto de rendimiento respetado.
  - excepciones: Estado de carga solo cuando aplique.
  - ejemplo: NSlider sin versión oscura documentada no está terminado.
  - dueno: Gestión de proyecto (usuario de la sesión)
  - fuente: FU-004
  - apartados: ["EN-13"]
  - relaciones: ["DEC-016", "DEC-019"]
- **RN-013** [CONFIRMADA]
  - contenido: Dependencias pesadas.
  - condicion: Cuando se necesita una biblioteca externa pesada (editor enriquecido, Gantt, editor de flujos).
  - consecuencia: Se envuelve, se viste con los tokens, vive dentro de @nebula/ui y se carga de forma diferida; el presupuesto de peso se mide por punto de entrada. Los valores exactos están pendientes (DEC-030).
  - excepciones: Ninguna indicada.
  - ejemplo: Importar solo NButton no arrastra el editor enriquecido.
  - dueno: Gestión de proyecto (usuario de la sesión)
  - fuente: FU-004
  - apartados: ["EN-09", "EN-12"]
  - relaciones: ["DEC-023", "DEC-030"]
- **RN-014** [CONFIRMADA]
  - contenido: Iconografía.
  - condicion: Cuando un componente usa iconos.
  - consecuencia: Lucide es el registro base; AnimateIcons se integra de forma opcional mediante registerIcons() donde aporte animación; la librería no depende de ninguno de forma dura.
  - excepciones: Ninguna indicada.
  - ejemplo: Sin AnimateIcons registrado, los iconos siguen funcionando con Lucide.
  - dueno: Gestión de proyecto (usuario de la sesión)
  - fuente: FU-004
  - apartados: ["EN-09"]
  - relaciones: ["DEC-013"]
- **RN-015** [CONFIRMADA]
  - contenido: Los 26 componentes existentes se actualizan a los mismos requisitos.
  - condicion: Para cada una de las 26 exportaciones visuales existentes (22 componentes y 4 gráficas).
  - consecuencia: Debe cumplir los requisitos comunes: densidad compacta, textos traducibles, cifras tabulares, estados sobre cuatro tonos, pruebas hasta el umbral y documentación; mientras no los cumpla, queda pendiente de actualizar.
  - excepciones: Ninguna indicada.
  - ejemplo: Una gráfica existente que muestra cifras sin números tabulares debe corregirse.
  - dueno: Gestión de proyecto (usuario de la sesión)
  - fuente: FU-001
  - apartados: ["EN-05"]
  - relaciones: ["DEC-026"]
- **RN-016** [CONFIRMADA]
  - contenido: Exclusiones de la versión 1.
  - condicion: Cuando un requisito exige escritura de derecha a izquierda (RTL).
  - consecuencia: No se atiende en la versión 1 y no se construye; queda fuera de alcance.
  - excepciones: La impresión y el documento no están excluidos: tienen cada uno su propio componente (DEC-053).
  - ejemplo: La adaptación de un componente para un idioma que se escribe de derecha a izquierda no se construye en la v1.
  - dueno: Gestión de proyecto (usuario de la sesión)
  - fuente: FU-001
  - apartados: ["EN-06"]
  - relaciones: ["DEC-021"]
  - preguntas: ["Q-028"]


## 6. Afirmaciones (AF), supuestos y dependencias

- **AF-001** [negocio]
  - contenido: Nébula (gestión de proyectos y operaciones) es una aplicación ficticia construida para probar visualmente el sistema de diseño; no es el producto.
  - fuente: FU-001
  - apartados: ["EN-02", "EN-06"]
- **AF-002** [negocio]
  - contenido: El destino mayor, según el usuario, es un framework completo para un ERP que generaría interfaces a partir de metadatos (estilo XAF), en otro repositorio.
  - fuente: FU-001
  - apartados: ["EN-01", "EN-02"]
- **AF-003** [inferencia]
  - contenido: Además del responsable y de los desarrolladores del framework generador (consumidor directo), actúan como actores indirectos los desarrolladores de aplicaciones ERP que usan lo generado y los usuarios finales de esas aplicaciones. Las fuentes no los nombran: es inferencia a confirmar.
  - fuente: FU-004
  - apartados: ["EN-04"]
- **AF-004** [negocio]
  - contenido: Estado actual declarado por el usuario: monorepo con @nebula/tokens, @nebula/ui y apps/demo; 26 exportaciones visuales (22 componentes y 4 gráficas); pipeline local con tipos, muro de estilos, Gherkin, pruebas y mutación; línea base ≈13 % de cobertura y ≈17 % de mutación; constitución y 18 ADR aceptados. Es declaración del negocio; la revisión de código la recoge en EV-001 a EV-010.
  - fuente: FU-001
  - apartados: ["EN-02", "EN-07"]
- **AF-005** [negocio]
  - contenido: Proceso actual (según las fuentes): el diseño se define en DESIGN.md, los cambios pasan por ADR aprobado por el responsable, los componentes se prueban visualmente en la app demo y el pipeline local verifica el código. Las fuentes no describen cómo se construye hoy una interfaz empresarial fuera de este repositorio ni cómo lo hace el generador.
  - fuente: FU-001
  - apartados: ["EN-07"]
- **AF-006** [inferencia]
  - contenido: Causa probable de la necesidad: las 26 exportaciones actuales no bastan para componer pantallas ERP completas (formularios, tablas, navegación, retroalimentación) y no cumplen aún los requisitos comunes (compacto, i18n, cifras, estados, umbrales). Causa conocida: la solicitud del usuario (DEC-025, DEC-026). La brecha como causa es hipótesis; la nota no la afirma así.
  - fuente: FU-002
  - apartados: ["EN-01", "EN-02"]
- **AF-007** [negocio]
  - contenido: La lista FU-002 propone 100 componentes en 9 familias (entrada y selección 22, formularios 6, datos y listas 14, navegación 13, retroalimentación 12, superposiciones 8, gráficas 14, indicadores y proceso 7, layout 4), controlados por props, slots y servicios, sin bibliotecas pesadas; los de «complejidad alta» son comparables a NObjectPicker o NModal.
  - fuente: FU-002
  - apartados: ["EN-05"]
- **AF-008** [negocio]
  - contenido: Quedan fuera de los 100, pero dentro de v1 como nivel aparte de mayor complejidad: Gantt, agenda de recursos, organigrama, editor de texto enriquecido, editor de flujos, tabla virtualizada, tabla dinámica y tablero de widgets.
  - fuente: FU-002
  - apartados: ["EN-05"]
- **AF-009** [futuro]
  - contenido: Proceso futuro propuesto: librería de componentes (tokens y UI) con gobierno de diseño por ADR, calidad por pipeline y catálogo, publicación en npm desde CI tras aprobación y consumo por el framework generador, que compone pantallas con componentes idénticos a los hechos a mano. Es propuesta, no existe aún.
  - fuente: FU-004
  - apartados: ["EN-08"]
- **AF-010** [inferencia]
  - contenido: La lista de 100 componentes fue redactada por el asistente en la sesión (FU-002) y el usuario no ha declarado aprobarla componente por componente; solo pidió que se hiciera. Su contenido es propuesta pendiente de confirmación.
  - fuente: FU-002
  - apartados: ["EN-05"]
- **AF-011** [negocio]
  - contenido: Hoy cambiar o agregar un componente es caótico: el código es legado, nadie sabe qué hace cada componente al 100 %, a veces se crea uno nuevo desde cero hasta para un input y hay casos con hasta 4 inputs de texto probablemente equivalentes. Todo queda en manos de un programador, el encargado de turno, sin nombre definido.
  - fuente: FU-006
  - apartados: ["EN-07"]
- **AF-012** [negocio]
  - contenido: Los sistemas actuales armados a mano en Vue alcanzaron su tope operativo; agregar un módulo grande tomaría muchísimo tiempo y la reusabilidad de componentes es nula. Por eso se optó por un generador de ERP; esta es la fase 1: definir los elementos visuales y los componentes reutilizables de Vue.
  - fuente: FU-006
  - apartados: ["EN-01", "EN-03"]


## 7. Evidencia del sistema (EV)

- **EV-001** [CORROBORADA]
  - contenido: @nebula/ui exporta 22 componentes (incluye NebulaProvider) y 4 gráficas desde el índice de la librería.
  - evidencia: {"revision": "main@e28eeebdfa6df81a13ba6ef74e3675f315714914", "archivo": "packages/ui/src/index.ts", "simbolo": "export { default as NButton ... AreaChart, BarChart, DonutChart, Sparkline }", "lineas": "7-28"}
  - limitaciones: Se contó por lectura del índice; no se ejecutó la compilación ni se comprobó lo publicado.
- **EV-002** [PARCIAL]
  - contenido: Ningún componente soporta densidad compacta: no existe el token --density.
  - evidencia: {"revision": "main@e28eeebdfa6df81a13ba6ef74e3675f315714914", "archivo": "packages/tokens/css/tokens.css", "simbolo": "búsqueda de 'density' sin resultados en packages/ y apps/demo/src"}
  - limitaciones: Una búsqueda sin resultados no prueba inexistencia; se buscó solo el texto 'density' y no se revisaron tamaños (prop size sm/md) que podrían dar una densidad equivalente.
- **EV-003** [CORROBORADA]
  - contenido: Los textos internos de la librería están en español fijo en el código y no hay diccionario de traducción; las fechas usan el idioma es-MX.
  - evidencia: {"revision": "main@e28eeebdfa6df81a13ba6ef74e3675f315714914", "archivo": "packages/ui/src/components/NDatePicker.vue", "simbolo": "shown, monthLabel, textos 'Hoy', 'Borrar', 'Mes anterior', 'Elegir fecha'", "lineas": "21-22, 60, 69-80"}
  - limitaciones: Se leyó NDatePicker, NObjectPicker (32, 34, 40, 52), ToastHost (9, 14), NLoader (4, prop label por defecto 'Cargando') y GlassMenu (38, 'Menú'). NField no tiene texto visible fijo hallado por búsqueda. Búsqueda de i18n/locale sin diccionario; no se revisaron los 22 componentes completos.
- **EV-004** [PARCIAL]
  - contenido: No hay cifras tabulares (tabular-nums) en la librería ni en los tokens.
  - evidencia: {"revision": "main@e28eeebdfa6df81a13ba6ef74e3675f315714914", "archivo": "packages/tokens/css", "simbolo": "búsqueda de 'tabular' y 'font-variant-numeric' sin resultados en packages/ y apps/demo/src"}
  - limitaciones: Una búsqueda sin resultados no prueba inexistencia; no se revisó si la tipografía elegida ya alinea cifras.
- **EV-005** [CORROBORADA]
  - contenido: La carcasa (barra lateral, pestañas, barra superior) y la tabla de proyectos viven en apps/demo, no en @nebula/ui.
  - evidencia: {"revision": "main@e28eeebdfa6df81a13ba6ef74e3675f315714914", "archivo": "apps/demo/src/components/layout/AppSidebar.vue", "simbolo": "AppSidebar, NavNode, TabStrip, AppTopbar; tabla en apps/demo/src/views/ProjectsView.vue (table.tbl, línea 137)"}
  - limitaciones: El índice de la librería no exporta ninguno de ellos (EV-001). La tabla es HTML propio de la vista, no un componente reutilizable.
- **EV-006** [CORROBORADA]
  - contenido: El tema (mode, hue, motion) vive en la librería con storageKey configurable y existe registerIcons.
  - evidencia: {"revision": "main@e28eeebdfa6df81a13ba6ef74e3675f315714914", "archivo": "packages/ui/src/stores/theme.ts", "simbolo": "theme, initTheme(opts.storageKey), applyTheme; registerIcons en packages/ui/src/icons/index.ts línea 33", "lineas": "9-14, 33-45"}
  - limitaciones: Solo lectura de código; la clave por defecto es 'nebula'. No se probó la persistencia en un navegador.
- **EV-007** [PARCIAL]
  - contenido: Pruebas existentes: 2 archivos en packages/ui/tests; cubren NButton, NAvatar, NField y los servicios toasts, menu y theme. El resto no tiene prueba.
  - evidencia: {"revision": "main@e28eeebdfa6df81a13ba6ef74e3675f315714914", "archivo": "packages/ui/tests/components.test.ts", "simbolo": "describe NButton, NAvatar, NField; stores.test.ts: notify, menú de vidrio, tema"}
  - limitaciones: No se ejecutaron pruebas ni cobertura, así que la línea base de resultados y porcentaje es NO_VERIFICADA. Sin pruebas: 19 de 22 componentes, 4 gráficas, tooltip, ctx, pointer, useMedia e iconos (por lectura de imports).
- **EV-008** [PARCIAL]
  - contenido: El pipeline tiene activas build, theme-check, gherkin, unit y mutation; bdd está activa solo en CI.
  - evidencia: {"revision": "main@e28eeebdfa6df81a13ba6ef74e3675f315714914", "archivo": "pipeline.json", "simbolo": "stages build, theme-check, gherkin, unit, mutation, bdd"}
  - limitaciones: Las etapas sin 'enabled' se leen como activas por omisión (supuesto). El flujo de CI .github/workflows/quality-gate.yml solo ejecuta typecheck y npm test; no ejecuta bdd ni mutation. tests/features está vacío, por lo que bdd no tiene escenarios. La mutación solo cubre stores y utils (stryker-config.json). No se ejecutó nada.
- **EV-009** [PARCIAL]
  - contenido: No existe Histoire, Changesets ni configuración de capturas visuales con Playwright.
  - evidencia: {"revision": "main@e28eeebdfa6df81a13ba6ef74e3675f315714914", "archivo": "package.json", "simbolo": "sin dependencias histoire/changesets/playwright; sin carpeta .changeset ni .histoire"}
  - limitaciones: Existe la carpeta .playwright-mcp con capturas sueltas de una herramienta de navegador, no una configuración de pruebas. Se buscó en los package.json y la raíz; no se revisaron otras ubicaciones.
- **EV-010** [CORROBORADA]
  - contenido: AppSidebar/NavNode, TabStrip y AppTopbar dependen en mayor o menor grado de datos y stores de la demo.
  - evidencia: {"revision": "main@e28eeebdfa6df81a13ba6ef74e3675f315714914", "archivo": "apps/demo/src/components/layout/AppTopbar.vue", "simbolo": "importa stores/ui, stores/workspace (activeTab, ws, viewMeta, openProject, newProject, openView) y data/mock (projects, clients, me, activity, statusMeta); relative de utils/format", "lineas": "3-8"}
  - limitaciones: TabStrip importa stores/workspace (ws, activate, closeTab, toggleGroup, visibleTabs, closeOthers, closeRight, childrenOf). NavNode es casi puro (props y eventos, solo navTree.ts para el tipo NavItem) pero AppSidebar importa stores ui, workspace, filters y navTree con textos fijos. Solo lectura de imports; no se midió el acoplamiento en plantilla y estilos.


## 8. Preguntas y respuestas (todas RESUELTAS; «cierre» es la respuesta registrada)

- **Q-001** [RESUELTA] tema: aprobacion-lista-100
  - contenido: La lista de 100 componentes (FU-002) la redactó el asistente en esta sesión; hoy consta que usted pidió que se hiciera, no que la revisó componente por componente. ¿Cómo la considera? (a) Aprobada completa, tal como está; (b) aprobada con recortes (indique cuáles componentes se quitan); (c) aprobada con añadidos (indique cuáles y qué hacen); (d) aprobada solo por categorías (indique cuáles de las nueve) y el resto queda en revisión.
  - cierre: Aprobada completa: la lista de 100 componentes ya había sido revisada por el solicitante antes (respuesta: «aprobada, ya la había revisado antes»).
  - apartados: ["EN-05", "EN-06", "RF Épica", "RF Features"]
- **Q-002** [RESUELTA] tema: conteo-migracion-carcasa
  - contenido: La barra lateral (NSidebar, fila 47), la barra superior (NTopbar, 48) y las pestañas (NTabStrip, 49) son la conversión de piezas que hoy existen solo dentro de la aplicación de demostración. Indique: (1) ¿cuentan como componentes nuevos de la librería (100) o como migración (quedarían 97 nuevos)?; (2) ¿la migración incluye desacoplarlas de los datos propios de la demostración para que la librería no dependa de ella?; (3) ¿la demostración pasa a usar los componentes de la librería y se eliminan sus copias locales, también la tabla de proyectos?; (4) los nombres actuales de la barra lateral y de las pestañas en la demostración ¿se conservan como alias o se renombran asumiendo un cambio de versión mayor, como dice el ADR 0009?
  - cierre: Las piezas de carcasa (barra lateral, barra superior y pestañas) son componentes de la librería, no una mera migración: respuesta «Obviamente son componentes». El conteo es 100 componentes nuevos más los que ya hay o habría (el solicitante pide un inventario completo que distinga qué viene de la librería actual y qué viene de la demo). Además se necesita un componente contenedor de aplicación (AppContainer, con toda la nomenclatura en inglés) con espacios exclusivos para la barra, las pestañas, el título y el contenedor de módulos donde se renderizan listas, dashboards y el resto de la aplicación, de modo que por preconfiguración todo quede conectado con solo juntar componentes de Vue. El solicitante anticipó que esta respuesta abre una segunda ronda; quedan abiertas la adopción por la demo, los alias o renombres, y el nombre del contenedor frente a NWorkspace.
  - apartados: ["EN-05", "EN-13", "RF Features", "RF Criterios de aceptación"]
- **Q-003** [RESUELTA] tema: alcance-nivel-complejo
  - contenido: La versión 1 incluye ocho elementos de mayor complejidad (Gantt, agenda de recursos, organigrama, editor de texto enriquecido, editor de flujos, tabla virtualizada, tabla dinámica y tablero de widgets), la paleta de comandos y la rejilla de renglones editable; ninguno está entre los 100. ¿Los construye esta épica? (a) No: esta épica son los 100 más la actualización de los 26 y esos diez elementos van en una épica posterior (indique en qué orden); (b) sí, todos dentro de esta épica (indique si antes o después de los 100); (c) solo algunos (indique cuáles). Para los que entren, diga en una frase qué debe hacer cada uno, en especial la rejilla de renglones editable y el tablero de widgets, que no tienen descripción funcional.
  - cierre: Opción (b): todo dentro de esta épica (respuesta: «TODO»): Gantt, agenda de recursos, organigrama, editor de texto enriquecido, editor de flujos, tabla virtualizada, tabla dinámica, tablero de widgets, paleta de comandos y rejilla de renglones editable. No se indicó el orden ni se describió qué debe hacer cada uno.
  - apartados: ["EN-05", "EN-06", "RF Épica", "RF Features"]
- **Q-004** [RESUELTA] tema: orden-prioridad-plazos
  - contenido: ¿En qué orden y con qué prioridad se entrega? Indique: (1) el orden entre actualizar los 26 existentes, construir los 100 y el nivel de mayor complejidad (uno antes que otro, o en paralelo); (2) qué categorías o componentes necesita primero el generador de interfaces del ERP; (3) la prioridad (Alta, Media o Baja) de cada una de las nueve categorías y de la actualización de los 26; (4) fechas objetivo o plazos, si existen (y si no existen, dígalo).
  - cierre: El orden puede variar: se pueden desarrollar varios componentes al mismo tiempo y probarlos en una sola ronda. No hay plazo: «el tiempo es infinito». No se dio prioridad por categoría.
  - apartados: ["EN-05", "EN-11", "EN-13", "RF Features", "RF Prioridad"]
- **Q-005** [RESUELTA] tema: esfuerzo-equipo-desarrollo
  - contenido: ¿Cuánto esfuerzo o tiempo estima el equipo de desarrollo para el cambio completo (100 componentes y actualización de los 26)? (a) Hay una cifra: indíquela por categoría o global; (b) aún no hay estimación: ¿quién la hará y cuándo? Indique además la capacidad del equipo (personas y dedicación) y qué información le faltaría al equipo para estimar (por ejemplo, definición de los componentes de complejidad alta, inventario de los 26 o criterios de aceptación).
  - cierre: No hay plazo fijo ni estimación de esfuerzo acotada: se puede dar una estimación de esfuerzo ilimitado y las historias pueden abarcar el 100 % de los casos aplicables. No se indicó la capacidad del equipo.
  - apartados: ["EN-11", "EN-13", "RF Prioridad", "RF Criterios de aceptación"]
- **Q-006** [RESUELTA] tema: usuario-final-consumidores
  - contenido: La constitución dice que el generador de interfaces del ERP es el único consumidor directo, pero los ADR prevén publicación abierta en npm y que terceros usen solo los tokens. (1) ¿Quién usa los componentes y a quién sirven al final: desarrolladores del equipo, usuarios finales de las aplicaciones generadas (qué perfiles)? (2) ¿Se espera algún consumidor externo? (a) Ninguno en la v1: se publica sin compromiso con terceros; (b) sí (cuántos y quiénes). (3) Si hay terceros, ¿qué compatibilidad se les debe: el mismo versionado semántico de DEC-018 u otra? (4) ¿Existe algún perfil con permisos o aprobaciones distintas además de usted como único autorizador?
  - cierre: El usuario final hoy es el futuro generador de formularios y del ERP. Tras publicarse, cualquier usuario podrá armar componentes siguiendo las guías y manuales que se generen en este repositorio, para que no quede en un único uso sino para el público en general. No se respondió la compatibilidad para terceros ni otros perfiles de aprobación.
  - apartados: ["EN-02", "EN-04", "EN-05", "EN-11"]
- **Q-007** [RESUELTA] tema: objetivo-negocio
  - contenido: ¿Qué problema concreto del generador de interfaces del ERP resuelven los 100 componentes? Confirme o corrija esta redacción: «que el generador pueda componer pantallas completas usando solo @nebula/ui, sin construir piezas a mano». Indique también un ejemplo de pantalla que hoy no se puede componer y qué resultado de negocio espera.
  - cierre: Hoy hay sistemas armados a mano en Vue que han alcanzado su tope operativo; hace falta agregar un módulo grande que, de implementarse así, tomaría muchísimo tiempo y con reusabilidad nula de componentes. Por eso se optó por un generador de ERP que resuelva el problema e incremente la escalabilidad de cualquier proyecto. Esta es la fase 1: determinar y definir los elementos visuales y los componentes reutilizables de Vue, lo que ya resuelve en parte el problema. No se dio un ejemplo de pantalla concreta.
  - apartados: ["EN-01", "EN-03"]
- **Q-008** [RESUELTA] tema: cierre-epica-medible
  - contenido: ¿Qué condición medible da por terminada la épica? Marque las que apliquen y fije el valor: (a) número de componentes entregados (100, o el que resulte tras recortes); (b) los 26 existentes alcanzan 80 % de cobertura y 60 % de mutación sobre el código nuevo o modificado; (c) auditoría de accesibilidad WCAG 2.2 AA pasada; (d) primer consumo real por el generador de interfaces; (e) presupuesto de rendimiento cumplido; (f) otra. ¿Cuál es la fecha objetivo?
  - cierre: La épica se da por terminada con (a) número de componentes entregados, (b) los 26 existentes con 80 % de cobertura y 60 % de mutación sobre el código nuevo o modificado, (c) auditoría de accesibilidad WCAG 2.2 AA pasada y (e) presupuesto de rendimiento cumplido, las cuatro por igual. Se omite (d): el consumo real por el generador se consulta en otro plan de ajuste de este apartado visual al ejecutarlo en el generador. No se dio fecha objetivo.
  - apartados: ["EN-13", "RF Épica"]
- **Q-009** [RESUELTA] tema: autorizacion-componentes-nuevos
  - contenido: Su regla exige un ADR aprobado antes de añadir algo que DESIGN.md no define, y varios de los 100 (por ejemplo NBanner, NDrawer, NTour, NLightbox, NBottomSheet, NAnchorNav, NTimeline, NDivider, NSortableList) no tienen equivalente en DESIGN.md. ¿Cómo se autoriza? (a) Su aprobación de la lista (Q-001) los autoriza como un todo y basta una enmienda o un ADR global; (b) un ADR por cada componente sin definición en DESIGN.md; (c) un ADR por categoría.
  - cierre: No se autoriza con un ADR por componente. Se analiza DESIGN.md para sacar métricas generales y un checklist obligatorio, no negociable, que cada componente debe cumplir para validar que está bien planeado; si un componente no está incluido en DESIGN.md pero cumple los requerimientos, puede estar. Esa tarea queda a cargo del asistente (con subagentes, retomando la segunda ronda de preguntas) y el solicitante aprobará los criterios y checklists.
  - apartados: ["EN-08", "EN-09", "EN-12", "RF Features"]
- **Q-010** [RESUELTA] tema: detalles-tabla-consulta-aprobados
  - contenido: DESIGN.md dice que los detalles de paginación, selección múltiple, acciones por fila y encabezados de tabla no están aprobados, y la lista de 100 especifica para NTable orden, selección, cabecera fija, totales y filas expandibles, y para NQueryBuilder grupos Y/O anidados. ¿(a) Los aprueba ahora como decisión visual (se enmendará DESIGN.md); (b) siguen como interpretación conservadora y los criterios de aceptación los marcan como pendientes de aprobación; (c) aprueba solo algunos (indique cuáles)?
  - cierre: Los detalles de paginación, selección múltiple, acciones por fila, encabezados de tabla, y los grupos Y/O anidados del constructor de consultas quedan aprobados como decisión visual, pero igualmente deben pasar por la revisión del checklist obligatorio de la pregunta anterior.
  - apartados: ["EN-09", "RF Criterios de aceptación"]
- **Q-011** [RESUELTA] tema: reglas-visibilidad-paginacion-contador
  - contenido: Dos reglas de visibilidad. (1) Paginación: con menos filas que el tamaño de página mínimo (5), ¿se oculta o se muestra la paginación? ¿Se permiten tamaños distintos de 5, 8 y 12? (2) Distintivo contador: con valor 0, ¿se oculta o se muestra «0»? Por encima de 99, ¿qué muestra?
  - cierre: Decisión delegada al asistente: aplicar la regla que más se ajuste a buenas prácticas de código y de accesibilidad (respuesta: «lo dejo a tu criterio»). El solicitante no fijó la regla concreta.
  - apartados: ["RF Criterios de aceptación"]
- **Q-012** [RESUELTA] tema: limite-libreria-persistencia
  - contenido: La librería no incluye servidor ni almacenamiento. Para NFileUpload (subir archivos), NCombobox (búsqueda asíncrona), NColumnChooser (guardar columnas), NAutosaveIndicator (autoguardado) y NCommentThread (adjuntos): (a) ¿el componente solo muestra estados y avisa con eventos, y quien envía, guarda y persiste es siempre la aplicación que lo usa?; (b) ¿o alguno incluye almacenamiento propio (indique cuál y dónde, por ejemplo la memoria local del navegador para las columnas)?
  - cierre: Las funciones de NFileUpload, NCombobox (búsqueda asíncrona), NColumnChooser, NAutosaveIndicator y NCommentThread (adjuntos) quedan aprobadas para agregarse por defecto, todas con opción de desactivarse: sin valor definido están activadas y, si se quiere, se ajusta el valor a mano. El componente de formulario ya genera por defecto una sanitización básica de datos.
  - apartados: ["EN-06", "EN-09", "RF Criterios de aceptación"]
- **Q-013** [RESUELTA] tema: formatos-regionales-idiomas
  - contenido: La librería debe ser genérica, pero NMaskedInput menciona teléfono, RFC, CLABE y folios y NCurrencyInput «con moneda». (1) ¿En qué países se usará (solo México, o también otros: cuáles)? (2) ¿Vienen máscaras predefinidas (teléfono, RFC, CLABE) o la librería ofrece solo una máscara configurable y quien la usa define el formato? (3) ¿Qué monedas soporta (solo MXN y USD, o cualquier código de moneda)? (4) ¿Qué variante del español es la predeterminada (es-MX, es-ES, neutra) y cómo cambian fechas, números y monedas al pasar a inglés?
  - cierre: Se definen al menos 3 formatos base y la librería se puede extender: quien la use puede incluir su propio formato por país mediante un archivo JSON configurado por una propiedad más del componente de Vue, con valor por defecto México, o mediante un comando que precargue instrucciones desde el JSON. No se indicaron los 3 formatos, las monedas ni la variante del español.
  - apartados: ["EN-09", "EN-06", "RF Criterios de aceptación"]
- **Q-014** [RESUELTA] tema: comportamiento-movil-tactil
  - contenido: (1) ¿Qué debe hacer en pantalla móvil cada uno de NWindowManager, NTour, NQueryBuilder y NSortableList? (a) Misma operación con otra presentación (por ejemplo ventanas a pantalla completa, arrastre con botones alternativos); (b) versión reducida (indique qué se pierde); (c) no se soporta en móvil (excepción a que ninguna operación esencial quede oculta). (2) ¿«Móvil» incluye Safari en iPhone y Chrome en Android? (3) Los 44 px táctiles, ¿son un mínimo obligatorio de aceptación o una meta de diseño (el ADR 0010 exige 24×24 px y fija 44 px como objetivo)? ¿Aplican también al modo compacto en escritorio?
  - cierre: En móvil se usa pantalla completa para lo que no quepa en ventanas o contenedores más pequeños; en contenedores más pequeños puede ser una ventana emergente. Por eso se especificó desktop first. No se respondió si «móvil» incluye iPhone y Android ni si los 44 px son mínimo obligatorio.
  - apartados: ["EN-09", "EN-11", "RF Criterios de aceptación"]
- **Q-015** [RESUELTA] tema: lightbox-tipos-documento
  - contenido: NLightbox muestra «imagen o documento», pero impresión y PDF quedan fuera de la v1. ¿Qué tipos admite? (a) Solo imágenes; (b) imágenes y vista previa de PDF con el visor del navegador; (c) otros (indique cuáles).
  - cierre: NLightbox admite imágenes, impresión y documento (respuesta: «esto ya supera los 100, no pasa nada, entre más mejor»). Esto entra en tensión con la exclusión de impresión y PDF de la versión 1.
  - apartados: ["EN-06", "RF Criterios de aceptación"]
- **Q-016** [RESUELTA] tema: graficas-tonos-color-no-unico-canal
  - contenido: Las 14 gráficas nuevas administran su propia paleta, pero el requisito común pide estados sobre cinco tonos. (1) ¿Qué requisitos comunes aplican a las gráficas? (a) Los cinco tonos solo donde la gráfica muestra estados y paleta propia en las demás; (b) los cinco tonos en todas; (c) paleta propia en todas. (2) ¿Cómo se cumple que el color no sea el único canal: etiquetas de valor, formas o patrones, tabla de datos alternativa, o todas?
  - cierre: Las gráficas muestran sus propios colores y todo es personalizable (full custom): si hay 5 colores por defecto, tiene que poder haber más para más espacio y más puntos, cada uno con su propio color. No se respondió cómo se evita que el color sea el único canal.
  - apartados: ["EN-09", "RF Criterios de aceptación"]
- **Q-017** [RESUELTA] tema: tono-neutro-definicion
  - contenido: El ADR 0006 y su decisión hablan de cinco tonos con «neutro», pero DESIGN.md §3.4 describe cuatro estados. ¿Qué es el tono neutro (qué color y para qué estados)? ¿Autoriza enmendar DESIGN.md para definirlo como token: (a) usted indica el color y el uso; (b) lo propone el diseño y usted lo aprueba mediante ADR?
  - cierre: Se regresa a cuatro tonos (éxito, información, advertencia, error): se revierte el quinto tono neutro. No se indicó cómo se muestran los estados que no son ninguno de los cuatro.
  - apartados: ["EN-09", "RF Criterios de aceptación"]
- **Q-018** [RESUELTA] tema: alcance-actualizacion-26
  - contenido: Para actualizar los 26 existentes: (1) ¿cada uno debe cumplir toda la definición de terminado (estados, claro y oscuro, móvil, WCAG 2.2 AA, capturas) o solo los requisitos comunes (densidad compacta, textos traducibles, cifras tabulares, cinco tonos, pruebas y documentación)? (2) Si un componente no maneja cifras o estados, ¿queda exento de ese requisito? (3) «Código nuevo o modificado» para el 80 % de cobertura y 60 % de mutación: ¿solo las líneas cambiadas, el archivo que se toca o el componente completo?
  - cierre: Cada uno de los 26 existentes debe cumplir la definición de terminado completa, porque hay cosas que se les pueden estar escapando y no los dejan aptos para ser un framework visual completo que empate con el generador. No se respondió si hay exenciones ni el alcance de «código nuevo o modificado».
  - apartados: ["EN-05", "EN-13", "RF Features", "RF Criterios de aceptación"]
- **Q-019** [RESUELTA] tema: matriz-capturas-catalogo
  - contenido: Para cada uno de los cerca de 126 componentes, ¿se exige la matriz completa de capturas (claro y oscuro, cómodo y compacto, movimiento reducido) o una muestra? (a) Matriz completa en todos; (b) matriz completa solo en los de complejidad alta y los que cambian con la densidad, y una captura base en el resto; (c) otro criterio (indique).
  - cierre: Opción (a): matriz completa de capturas en todos los componentes.
  - apartados: ["EN-12", "EN-13", "RF Criterios de aceptación"]
- **Q-020** [RESUELTA] tema: auditoria-accesibilidad-responsable
  - contenido: ¿Quién ejecuta antes de cada versión (1) la auditoría automática de accesibilidad y (2) la revisión manual con lector de pantalla, con qué herramientas y quién da el visto bueno? Hoy no se ha hecho una auditoría formal: ¿debe pasar antes de cerrar la épica? Si no tiene preferencia de herramientas, indíquelo y se pedirá una propuesta a Informática.
  - cierre: Quien ejecuta la auditoría de accesibilidad, tanto la automática como la revisión manual con lector de pantalla, es «El desarrollador», definido como un rol y no como una persona en concreto (respuesta a Q-030, opción a). No se indicaron herramientas.
  - apartados: ["EN-11", "EN-12", "EN-13", "RF Criterios de aceptación"]
- **Q-021** [RESUELTA] tema: presupuesto-rendimiento-punto-entrada
  - contenido: El presupuesto de referencia es JS ≤ 60 kB y CSS ≤ 10 kB gzip para la base y 60 fps. (1) ¿Los aprueba como límite por cada punto de entrada, o primero se calibran con una línea base (quién y cuándo)? (2) Si un punto de entrada lo supera, ¿bloquea la integración, requiere su aprobación mediante ADR o solo informa? (3) ¿Qué equipo de gama media se usa como referencia para los 60 fps?
  - cierre: Aprobado el presupuesto de rendimiento: JS ≤ 60 kB y CSS ≤ 10 kB gzip como base, pudiendo extenderse hasta 100 kB de JS y hasta 15 kB de CSS. No se respondió la consecuencia de superarlo ni el equipo de referencia para los 60 fps.
  - apartados: ["EN-09", "EN-13", "RF Criterios de aceptación"]
- **Q-022** [RESUELTA] tema: proceso-actual-componentes
  - contenido: Describa cómo se añade o cambia hoy un componente: quién lo pide, quién lo diseña, quién lo aprueba, quién lo construye, con qué herramientas y dónde se registra, incluidos pasos manuales o con herramientas ajenas al sistema. Si hoy no hay proceso (una sola persona lo hace todo), diga «no aplica» e indique quién lo hace.
  - cierre: El proceso actual es muy caótico: al ser código legado nadie sabe qué hace al 100 % cada componente y a veces, hasta para un input, se prefiere crear uno nuevo desde cero, de modo que en casos exagerados hay hasta 4 inputs de texto que seguramente hacen lo mismo. Todo queda en manos de un programador, el encargado de turno; no se define un nombre.
  - apartados: ["EN-07"]
- **Q-023** [RESUELTA] tema: nombres-appcontainer
  - contenido: (1) AppContainer, ¿es el mismo componente que NWorkspace (fila 50 de la lista, la carcasa que une barra lateral, barra superior y pestañas) con otro nombre, o es un componente adicional? (2) Convención de nombres, toda en inglés: ¿llevan todos el prefijo N (NSidebar, NTopbar, NTabStrip) y AppContainer sin prefijo, o todos con prefijo (NAppContainer), o ninguno?
  - cierre: Todos los componentes llevan el prefijo Nebula en lugar de la N inicial («sustituir la N por Nebula al inicio de todo») y el resto del nombre va en inglés. El solicitante pidió determinar si NWorkspace (fila 50) y su idea del contenedor de aplicación son lo mismo: se determinó que son el mismo componente (la carcasa que une barra lateral, barra superior y pestañas), al que se añaden espacios propios para el título y el contenedor de módulos; su nombre es NebulaAppContainer y no suma un componente adicional.
  - apartados: ["EN-05", "EN-09", "RF Features"]
- **Q-024** [RESUELTA] tema: adopcion-demo-alias
  - contenido: (1) ¿La demostración pasa a usar los componentes de la librería y se eliminan sus copias locales (barra lateral, pestañas, barra superior y tabla de proyectos)? (2) Los nombres actuales de la demostración (NavNode, TabStrip, AppTopbar): ¿se conservan como alias o se renombran asumiendo un cambio de versión mayor (ADR 0009)?
  - cierre: La demostración pasa a usar los nuevos componentes y se eliminan sus copias locales; aplica a todo (barra lateral, pestañas, barra superior, tabla y formulario). No hay alias: se usan los nombres reales de los componentes.
  - apartados: ["EN-05", "EN-13", "RF Criterios de aceptación"]
- **Q-025** [RESUELTA] tema: aprobacion-inventario-completo
  - contenido: Se preparó el inventario completo que pediste, en COMPONENTES-EPIC-2026-001.md (raíz del proyecto): los 100 nuevos, los 26 existentes de la librería actual («de aquí»), las piezas de la demo que se convierten en componentes («de allá») y AppContainer. ¿Lo apruebas tal como está, o qué agregas, quitas o mueves?
  - cierre: Inventario aprobado («apruebo el inventario»), con los ajustes que derivan de sus respuestas posteriores: prefijo Nebula, NebulaAppContainer como fila 50 y dos componentes añadidos por Q-028 (versión 2, 138 componentes).
  - apartados: ["EN-05", "EN-06", "RF Épica", "RF Features"]
- **Q-026** [RESUELTA] tema: orden-descripcion-nivel-complejo
  - contenido: Sobre los diez elementos de mayor complejidad que ahora entran en esta épica: (1) ¿Van antes, después o en paralelo a los 100? (2) Describe en una frase qué debe hacer cada uno, en especial la rejilla de renglones editable (qué se edita y dónde) y el tablero de widgets (qué widgets y qué se reorganiza); para Gantt, agenda de recursos, organigrama, editor de texto enriquecido, editor de flujos, tabla virtualizada, tabla dinámica y paleta de comandos basta una frase cada uno.
  - cierre: Los diez elementos de mayor complejidad van en paralelo con los 100; dentro de la lista de pendientes pueden ir hasta el final (así el agente los manda al último), pero se respeta que estén en la misma lista. La descripción funcional de cada uno es la del inventario aprobado (sección C).
  - apartados: ["EN-05", "EN-06", "RF Features", "RF Criterios de aceptación"]
- **Q-027** [RESUELTA] tema: persistencia-envio-datos
  - contenido: Para NFileUpload, NCombobox, NColumnChooser, NAutosaveIndicator y NCommentThread, que quedan activados por defecto: ¿el componente solo muestra estados y avisa con eventos, y la aplicación que lo usa es quien envía, guarda y persiste los datos? ¿O el propio componente realiza el envío o el guardado (por ejemplo subir el archivo a una dirección o guardar columnas en la memoria local del navegador)? Indica la opción por componente.
  - cierre: La aplicación que usa los componentes es quien envía, guarda y persiste los datos; los componentes solo hacen más cómodo el camino (muestran estados y avisan con eventos). Aplica a NFileUpload, NCombobox, NColumnChooser, NAutosaveIndicator y NCommentThread.
  - apartados: ["EN-06", "EN-09", "RF Criterios de aceptación"]
- **Q-028** [RESUELTA] tema: impresion-documentos-v1
  - contenido: Dijiste que NLightbox admite imágenes, impresión y documento, pero la versión 1 excluía impresión y PDF. ¿Qué cambia? (a) Solo NLightbox puede mostrar documentos (por ejemplo PDF con el visor del navegador) e invocar imprimir; las hojas de estilo de impresión y las vistas de documento (facturas, reportes) siguen fuera de la versión 1; (b) la impresión y las vistas de documento entran completas en la versión 1 (se enmendaría la constitución); (c) otra.
  - cierre: Impresión y documento no se resuelven con una hoja de estilo ni una vista de documento globales: habrá un componente para cada uno. NLightbox queda para imágenes; se añaden un componente de impresión y un componente de documento.
  - apartados: ["EN-06", "EN-09", "RF Criterios de aceptación"]
- **Q-029** [RESUELTA] tema: estados-neutros-cuatro-tonos
  - contenido: Con cuatro tonos (éxito, información, advertencia, error): (1) ¿cómo se muestra un estado que no es ninguno de los cuatro (por ejemplo «borrador» o «cancelado»)? (a) texto con icono sin tono de color, usando el gris de texto secundario que ya existe; (b) con el tono de información; (c) otra. (2) Esta decisión revierte el ADR 0006 y la enmienda A3 de DESIGN.md que se aplicó con cinco tonos: ¿autorizas que se escriba un ADR que sustituya al 0006 y se corrija DESIGN.md a cuatro tonos?
  - cierre: Se definen sub-estados que se aplican a los cuatro tonos; por ejemplo, borrador es información y cancelado es error. El catálogo completo de sub-estados no se dio.
  - apartados: ["EN-09", "RF Criterios de aceptación"]
- **Q-030** [RESUELTA] tema: responsable-accesibilidad-respuesta
  - contenido: Tu respuesta a la pregunta de quién ejecuta la auditoría de accesibilidad fue «1» y no puedo interpretarla sin suponer. ¿Qué quisiste decir? Por ejemplo: (a) una sola persona hace tanto la auditoría automática como la revisión manual con lector de pantalla (¿quién?); (b) la opción 1 de la pregunta (la auditoría automática la ejecuta alguien definido); (c) aún no hay responsable. Indica también si la auditoría debe pasar antes de cerrar la épica (ya consta en el cierre) y con qué herramientas, o que pida una propuesta.
  - cierre: «El desarrollador», como rol y no como persona en concreto, hace tanto la auditoría automática como la revisión manual (opción a).
  - apartados: ["EN-11", "EN-12", "EN-13"]
- **Q-031** [RESUELTA] tema: formatos-base
  - contenido: Dijiste que se definen al menos 3 formatos base con México por defecto. ¿Cuáles son? Propuesta: teléfono de México, RFC y CLABE (los tres mencionados en NMaskedInput). Indica si apruebas esos tres, cuáles cambias, y qué monedas y variante del español usa México por defecto (por ejemplo MXN y es-MX).
  - cierre: Los tres formatos base son tres formatos regionales aplicables a todos los componentes que tienen una diferencia por país (no tres componentes): por ejemplo México, Estados Unidos y Canadá, con México por defecto. No se dieron monedas ni variante del español.
  - apartados: ["EN-06", "EN-09", "RF Criterios de aceptación"]
- **Q-032** [RESUELTA] tema: tactil-44px
  - contenido: Los 44 px de objetivo táctil, ¿son un mínimo obligatorio de aceptación o una meta de diseño (el ADR 0010 exige 24×24 px como mínimo)? ¿Aplican también al modo compacto en escritorio? ¿«Móvil» incluye Safari en iPhone y Chrome en Android?
  - cierre: Los 44 px fueron un exceso: se investiga el mínimo móvil y se aplica como mínimo. Investigado: WCAG 2.2, criterio 2.5.8 (Tamaño del objetivo, mínimo, nivel AA) exige 24×24 píxeles CSS, con excepción por espaciado; 44×44 es el criterio reforzado de nivel AAA (2.5.5). No se respondió si móvil incluye Safari en iPhone y Chrome en Android.
  - apartados: ["EN-09", "EN-11", "RF Criterios de aceptación"]


## 9. Fuentes

- **FU-001**: Nota de planeación: decisiones y solicitudes del usuario en la sesión. (`fuentes/nota_planeacion.md`)
- **FU-002**: Lista de 100 componentes nuevos propuestos y requisitos comunes. (`fuentes/lista_100_componentes.md`)
- **FU-003**: DESIGN.md: especificación visual del sistema de diseño (biblia), con enmiendas aprobadas. (`fuentes/design.md`)
- **FU-004**: Constitución del proyecto. (`fuentes/constitucion.md`)
- **FU-005**: ADR 0001 a 0018 consolidados. (`fuentes/adr_consolidado.md`)
- **FU-006**: Respuestas del solicitante a las 22 preguntas (archivo PREGUNTAS-EPIC-2026-001.md contestado). (`fuentes/respuestas_2026-12-02.md`)
- **FU-007**: Inventario completo de componentes aprobado por el solicitante, versión 2 (138 componentes). (`fuentes/inventario_aprobado_v2.md`)
- **FU-008**: Respuestas del solicitante a las sub-preguntas de la segunda ronda (Q-023 a Q-032). (`fuentes/respuestas_ronda2_2026-12-02.md`)
