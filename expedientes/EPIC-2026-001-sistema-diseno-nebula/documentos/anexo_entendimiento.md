# Anexo del Documento de Entendimiento — EPIC-2026-001

## 0. Estado general
<!-- RESUMEN_VALIDACION -->
Cifras de `validacion_entendimiento.json` generadas por script el 2026-12-02 (sin veredicto de aprobación):
- comprobaciones: 133, registradas: 133, cumple: 104, no cumple: 3, no aplica: 3, sin evaluar: 0, bloqueadas: 2, sin cerrar: 2, pendientes de firma: 21, pendientes humanos: 19
<!-- /RESUMEN_VALIDACION -->

Ninguna sección está aprobada. La firma, la lectura y la aprobación del documento (secciones 14 y 15) quedan en manos de una persona autorizada; el asistente no simula ninguna confirmación.

## 1. Estado por sección
Las comprobaciones CH-EN-nn se registran en la fase 8 con `auto` y `registrar`; hasta entonces el estado es «redactada, por validar».

| Sección | Estado | Pregunta o decisión que la limita |
|---|---|---|
| Metadatos | Redactada; la aprobación y la firma quedan para una persona | DEC-001, DEC-002, DEC-028 |
| 1. Problema o necesidad | Redactada, por validar | Q-007, Q-022 (la causa de fondo la afirma el solicitante; no se demostró en el código) |
| 2. Contexto | Redactada, por validar | La línea base de ≈13 % y ≈17 % no se verificó (EV-007) |
| 3. Objetivo | Redactada, por validar | Sin meta de fecha (Q-008) |
| 4. Usuarios y actores | Redactada, por validar | Compatibilidad para terceros sin respuesta (Q-006); actores indirectos por inferencia (AF-003) |
| 5. Alcance | Redactada, por validar | Prioridad por categoría y capacidad del equipo sin respuesta (Q-004, Q-005) |
| 6. Fuera de alcance | Redactada, por validar | Motivo de la exclusión de RTL no consta (DEC-021) |
| 7. Proceso actual | Redactada, por validar | Quién propone los ADR y quién es el encargado de turno no consta (Q-022) |
| 8. Proceso propuesto | Redactada, por validar | Checklist y catálogo de sub-estados aún por elaborar y aprobar (DEC-035, DEC-054) |
| 9. Reglas de negocio | Redactada, por validar | Exenciones y alcance de «código modificado» sin respuesta (Q-018); consecuencia de superar el presupuesto sin respuesta (Q-021) |
| 10. Dependencias y supuestos | Redactada, por validar | Resultado de la verificación del scope @nebula (DEC-006) |
| 11. Restricciones | Redactada, por validar | Presupuesto económico y capacidad del equipo sin respuesta |
| 12. Riesgos | Redactada, por validar | Los riesgos 2 a 7 son de la revisión técnica |
| 13. Criterios de éxito | Redactada, por validar | Equipo de referencia de 60 fps sin respuesta (Q-021); sin fecha objetivo (Q-008) |
| 14. Aprobación | Sin aprobación; queda como la plantilla | Requiere una persona autorizada |
| 15. Historial de cambios | Sin cambios posteriores a la aprobación; queda como la plantilla | No hay aprobación inicial |

## 2. Afirmaciones por categoría
Las categorías siguen el modelo de negocio; los estados de verificación vienen de la investigación del código.

**Negocio (dicho por el solicitante):** AF-001 (Nébula es una aplicación ficticia), AF-002 (destino: generador de ERP en otro repositorio), AF-004 (estado actual declarado), AF-005 y AF-011 (proceso actual caótico, encargado de turno), AF-007 y AF-008 (lista de 100 y nivel de mayor complejidad), AF-012 (tope operativo de los sistemas armados a mano).

**Sistema (evidencia del código, revisión main@e28eeeb):** EV-001 corroborada (22 componentes y 4 gráficas); EV-002 parcial (sin densidad compacta); EV-003 corroborada (textos fijos en español); EV-004 parcial (sin cifras tabulares); EV-005 corroborada (carcasa y tabla en la demo); EV-006 corroborada (tema, storageKey y registerIcons); EV-007 parcial (pruebas en 3 de 22 componentes; línea base no verificada); EV-008 parcial (pipeline); EV-009 parcial (sin Histoire, Changesets ni capturas); EV-010 corroborada (dependencia de la carcasa respecto de la demo).

**Futuro (propuesta o requisito):** AF-009 (proceso propuesto). Decisiones confirmadas: DEC-003 a DEC-057 y RN-001 a RN-016, todas CONFIRMADAS con su fuente.

**Inferencia:** AF-003 (actores indirectos: desarrolladores de aplicaciones ERP y usuarios finales), AF-006 (causa probable de la necesidad), AF-010 (la lista de 100 fue redactada por el asistente; ya aprobada por DEC-047). El riesgo de volumen de la sección 12 es inferencia del asistente.

Fuentes: FU-001 a FU-008, en `fuentes/`. El texto del documento no cita la fuente de cada afirmación; este anexo la conserva.

## 3. Revisión del repositorio examinada
Rama `main`, revisión `e28eeebdfa6df81a13ba6ef74e3675f315714914` (abreviada main@e28eeeb). Solo lectura: no se compiló ni se ejecutó ninguna prueba ni el pipeline. Limitaciones: una búsqueda sin resultados no prueba inexistencia (EV-002, EV-004); no se leyeron completos los 22 componentes (EV-003); la línea base de cobertura y mutación no se verificó (EV-007); el flujo de CI hallado solo corre tipos y pruebas unitarias (EV-008); se supuso activa toda etapa del pipeline sin la marca de desactivada.

## 4. Contradicciones y su origen
- Cinco tonos (ADR 0006, enmienda A3 y constitución) frente a cuatro tonos con sub-estados: resuelta por el solicitante (DEC-012, DEC-054). No consta que se haya escrito el ADR que sustituya al 0006 ni que se hayan corregido DESIGN.md y la constitución; por eso la sección 12 lo registra como riesgo.
- 44 px frente a 24×24 px: resuelta por el solicitante (DEC-057). Los ADR y la constitución siguen diciendo 44 px.
- Impresión y PDF fuera de la versión 1 frente a NebulaLightbox con documentos: resuelta con componentes propios (DEC-040, DEC-053).
- Conteo de «100 nuevos» con piezas de la demo: resuelta, los diez «de allá» están dentro de los 100 (DEC-050).
- La nota llama «hechos verificables» a la línea base de 13 % y 17 %: sigue sin comprobarse (EV-007).

## 5. Preguntas abiertas y decisiones pendientes
Las 32 preguntas del expediente (Q-001 a Q-032) están RESUELTAS. Quedan estas decisiones sin respuesta, todas del solicitante, que ningún documento afirma:
- Prioridad por categoría, capacidad del equipo y presupuesto (Q-004, Q-005, DEC-032): desbloquean las secciones 5, 11 y 12.
- Compatibilidad que se debe a terceros (Q-006): sección 4.
- Monedas y variante del español por defecto (Q-013, Q-031): sección 9.
- Consecuencia de superar el presupuesto de rendimiento y equipo de referencia de 60 fps (Q-021, DEC-030): secciones 9 y 13.
- Navegadores móviles que cuentan como móvil (Q-014, Q-032): sección 9.
- Exenciones a la definición de terminado y alcance de «código modificado» (Q-018): sección 9.
- Cómo se evita que el color sea el único canal de información en las gráficas (Q-016): sección 9.
- Contenido del catálogo de sub-estados (Q-029, DEC-054) y checklist obligatorio (DEC-035): los elabora el asistente y los aprueba el solicitante.
- Reglas concretas de visibilidad de NebulaPagination y NebulaCounterBadge (DEC-045).
- Resultado de la verificación del scope @nebula (DEC-006).
- Si se escribirá el ADR que sustituya al 0006 y se corregirán DESIGN.md y la constitución.

## 6. Omitido por falta de confirmación
Nada de lo siguiente está en el documento limpio, porque ninguna pregunta resuelta, decisión ni fuente lo confirma.
- Prioridad por categoría (Q-004): el solicitante no la dio.
- Capacidad del equipo y estimación de esfuerzo (Q-005): no se indicó.
- Compatibilidad que se debe a terceros que usen la librería (Q-006; esqueleto E-14): no se respondió.
- Monedas que soporta la librería y variante del español por defecto (Q-013, Q-031): no se dieron.
- Consecuencia de superar el presupuesto de rendimiento y equipo de referencia para los 60 fps (Q-021; esqueleto E-49): no se respondió. Por eso la sección 12 no incluye el riesgo del presupuesto sin consecuencia.
- Navegadores móviles que cuentan como móvil, por ejemplo Safari en iPhone y Chrome en Android (Q-014, Q-032): no se respondió.
- Exenciones a la definición de terminado y alcance de «código nuevo o modificado» (línea, archivo o componente) (Q-018): no se respondió.
- Cómo se evita que el color sea el único canal de información en las gráficas (Q-016): no se respondió.
- Contenido del catálogo de sub-estados más allá de los ejemplos «borrador» e información y «cancelado» y error (Q-029, DEC-054): aún no existe.
- Motivo de la exclusión de RTL en la versión 1 (DEC-021): la nota no lo da; el documento solo dice que es decisión del solicitante.
- Quién propone y redacta hoy los ADR y quién es el encargado de turno (Q-022): no tiene nombre.
- Cómo se construye hoy una interfaz empresarial fuera del repositorio, y un ejemplo de pantalla concreta (Q-007): no se dio.
- Por qué se plantea ahora y qué pasa si se pospone: ninguna fuente lo dice.
- Fecha objetivo del cierre de la iniciativa (Q-008) y fecha de la verificación del scope @nebula (DEC-006).
- Si se escribirá el ADR que sustituya al 0006 y se corregirán DESIGN.md y la constitución.
- Citas literales de respuestas (Q-001, Q-002, Q-011, Q-015, Q-023, Q-025): su contenido está recogido en el documento con otras palabras; la cita textual no se reproduce.
- Herramientas de la auditoría de accesibilidad (Q-020, Q-030): no se indicaron.
- Fecha y umbral a partir de los cuales el bloqueo por cobertura y mutación se activa sobre el código antiguo (DEC-015, RN-006): no constan; el documento solo dice que mientras la línea base sea baja el umbral es una meta.

## 7. Propuestas de redacción
Ninguna.
