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
