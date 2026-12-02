# Anexo de Requerimientos Funcionales — Sistema de diseño Nébula: librería de componentes para un generador de interfaces ERP

Evidencia del documento `requerimientos.md` (limpio) y de su borrador. Este anexo conserva los identificadores internos que el documento limpio no muestra.

## Estado general

- Iniciativa EPIC-2026-001, clasificación Complejo, expediente congelado el 2026-12-02 con la puerta aprobada.
- Revisión del repositorio examinada: main@e28eeeb (completa e28eeebdfa6df81a13ba6ef74e3675f315714914). Solo lectura; no se ejecutó nada.
- El documento limpio no está aprobado por ninguna persona. No hay documento de casos de prueba: los criterios conservan el marcador TC-XXX y no se inventan casos.
- Epic: el bloque Epic del documento usa el identificador EPIC-001 y la descripción remite a la iniciativa EPIC-2026-001, porque la comprobación automática de identificador de Epic del plugin no acepta el formato de la iniciativa (EPIC-AAAA-NNN) como identificador de Epic.
- Estructura: 1 Epic, 18 Features y 70 historias (US-001 a US-070) con sus criterios; la tabla de trazabilidad tiene una fila por historia.

<!-- RESUMEN_VALIDACION -->
Cifras de `validacion_requerimientos.json` generadas por script el 2026-12-02 (sin veredicto de aprobación):
- comprobaciones: 127, registradas: 127, cumple: 105, no cumple: 4, no aplica: 12, sin evaluar: 0, bloqueadas: 6, sin cerrar: 6, pendientes de firma: 0, pendientes humanos: 0
<!-- /RESUMEN_VALIDACION -->

## Cobertura del inventario aprobado (138 componentes)

| Grupo | Historias | Componentes |
|---|---|---|
| Lista aprobada, filas 1 a 100 | US-001 a US-047 | 100 |
| Existentes (26) | US-048 y US-049 | 26 |
| Mayor complejidad (filas 101 a 110) | US-061 a US-064 | 10 |
| Impresión y documento (filas 111 y 112) | US-065 | 2 |

NebulaAppContainer es la fila 50 (antes NWorkspace) y no suma un componente. La fila 98 agrupa NebulaStack y NebulaGrid en una sola entrada del inventario.

## Evaluación INVEST por historia

Resultado de aplicar INVEST a cada historia. Reglas de lectura: «Cumple» sin reservas; «Cumple con reserva» cuando la única reserva es la capacidad del equipo; «Parcial» cuando falta información o hay una dependencia que se documenta; «No cumple» con propuesta de división que no cambia el alcance acordado.

### INVEST US-001 — Elección única y grupos de casillas

- **Independiente:** Parcial: depende de US-066 y de los requisitos comunes de US-051 a US-057; el orden de entrega es libre y varios componentes avanzan en paralelo.
- **Negociable:** Cumple: describe lo que el componente hace y deja abierto el cómo; los nombres vienen del inventario aprobado.
- **Valiosa:** Cumple: permite al generador componer pantallas sin armar la pieza a mano.
- **Estimable:** Parcial: el alcance está descrito; no hay estimación de esfuerzo ni capacidad del equipo.
- **Pequeña:** Cumple con reserva: tamaño reducido; la capacidad del equipo no se declaró.
- **Comprobable:** Cumple: criterios observables que permiten decidir si pasa o falla.

### INVEST US-002 — Controles deslizantes

- **Independiente:** Parcial: depende de US-066 y de los requisitos comunes de US-051 a US-057; el orden de entrega es libre y varios componentes avanzan en paralelo.
- **Negociable:** Cumple: describe lo que el componente hace y deja abierto el cómo; los nombres vienen del inventario aprobado.
- **Valiosa:** Cumple: permite al generador componer pantallas sin armar la pieza a mano.
- **Estimable:** Parcial: el alcance está descrito; no hay estimación de esfuerzo ni capacidad del equipo.
- **Pequeña:** Cumple con reserva: tamaño reducido; la capacidad del equipo no se declaró.
- **Comprobable:** Cumple: criterios observables que permiten decidir si pasa o falla.

### INVEST US-003 — Entradas numéricas, de importe y de porcentaje

- **Independiente:** Parcial: depende de US-066 y de los requisitos comunes de US-051 a US-057; el orden de entrega es libre y varios componentes avanzan en paralelo.
- **Negociable:** Cumple: describe lo que el componente hace y deja abierto el cómo; los nombres vienen del inventario aprobado.
- **Valiosa:** Cumple: permite al generador componer pantallas sin armar la pieza a mano.
- **Estimable:** Parcial: el alcance está descrito; no hay estimación de esfuerzo ni capacidad del equipo.
- **Pequeña:** Cumple con reserva: tamaño reducido; la capacidad del equipo no se declaró.
- **Comprobable:** Parcial: monedas que debe soportar NebulaCurrencyInput; los criterios redactados son observables.

### INVEST US-004 — Entradas con máscara y de contraseña

- **Independiente:** Parcial: depende de US-066 y de los requisitos comunes de US-051 a US-057; el orden de entrega es libre y varios componentes avanzan en paralelo.
- **Negociable:** Cumple: describe lo que el componente hace y deja abierto el cómo; los nombres vienen del inventario aprobado.
- **Valiosa:** Cumple: permite al generador componer pantallas sin armar la pieza a mano.
- **Estimable:** Parcial: el alcance está descrito; no hay estimación de esfuerzo ni capacidad del equipo.
- **Pequeña:** Cumple con reserva: tamaño reducido; la capacidad del equipo no se declaró.
- **Comprobable:** Cumple: criterios observables que permiten decidir si pasa o falla.

### INVEST US-005 — Búsqueda y área de texto

- **Independiente:** Parcial: depende de US-066 y de los requisitos comunes de US-051 a US-057; el orden de entrega es libre y varios componentes avanzan en paralelo.
- **Negociable:** Cumple: describe lo que el componente hace y deja abierto el cómo; los nombres vienen del inventario aprobado.
- **Valiosa:** Cumple: permite al generador componer pantallas sin armar la pieza a mano.
- **Estimable:** Parcial: el alcance está descrito; no hay estimación de esfuerzo ni capacidad del equipo.
- **Pequeña:** Cumple con reserva: tamaño reducido; la capacidad del equipo no se declaró.
- **Comprobable:** Cumple: criterios observables que permiten decidir si pasa o falla.

### INVEST US-006 — Selectores de fecha, hora y periodo

- **Independiente:** Parcial: depende de US-066 y de los requisitos comunes de US-051 a US-057; el orden de entrega es libre y varios componentes avanzan en paralelo.
- **Negociable:** Cumple: describe lo que el componente hace y deja abierto el cómo; los nombres vienen del inventario aprobado.
- **Valiosa:** Cumple: permite al generador componer pantallas sin armar la pieza a mano.
- **Estimable:** Parcial: el alcance está descrito; no hay estimación de esfuerzo ni capacidad del equipo.
- **Pequeña:** Parcial: agrupa 4 componentes; se propone dividir por componente si el equipo no la completa en una iteración (capacidad no declarada).
- **Comprobable:** Cumple: criterios observables que permiten decidir si pasa o falla.

### INVEST US-007 — Campo con búsqueda asíncrona

- **Independiente:** Parcial: depende de US-066 y de los requisitos comunes de US-051 a US-057; el orden de entrega es libre y varios componentes avanzan en paralelo.
- **Negociable:** Cumple: describe lo que el componente hace y deja abierto el cómo; los nombres vienen del inventario aprobado.
- **Valiosa:** Cumple: permite al generador componer pantallas sin armar la pieza a mano.
- **Estimable:** Parcial: el alcance está descrito; no hay estimación de esfuerzo ni capacidad del equipo.
- **Pequeña:** Parcial: un componente de complejidad alta; cabe en una iteración solo si la capacidad del equipo lo permite (no declarada).
- **Comprobable:** Cumple: criterios observables que permiten decidir si pasa o falla.

### INVEST US-008 — Selección múltiple y etiquetas libres

- **Independiente:** Parcial: depende de US-066 y de los requisitos comunes de US-051 a US-057; el orden de entrega es libre y varios componentes avanzan en paralelo.
- **Negociable:** Cumple: describe lo que el componente hace y deja abierto el cómo; los nombres vienen del inventario aprobado.
- **Valiosa:** Cumple: permite al generador componer pantallas sin armar la pieza a mano.
- **Estimable:** Parcial: el alcance está descrito; no hay estimación de esfuerzo ni capacidad del equipo.
- **Pequeña:** Cumple con reserva: tamaño reducido; la capacidad del equipo no se declaró.
- **Comprobable:** Cumple: criterios observables que permiten decidir si pasa o falla.

### INVEST US-009 — Selección jerárquica por niveles

- **Independiente:** Parcial: depende de US-066 y de los requisitos comunes de US-051 a US-057; el orden de entrega es libre y varios componentes avanzan en paralelo.
- **Negociable:** Cumple: describe lo que el componente hace y deja abierto el cómo; los nombres vienen del inventario aprobado.
- **Valiosa:** Cumple: permite al generador componer pantallas sin armar la pieza a mano.
- **Estimable:** Parcial: el alcance está descrito; no hay estimación de esfuerzo ni capacidad del equipo.
- **Pequeña:** Parcial: un componente de complejidad alta; cabe en una iteración solo si la capacidad del equipo lo permite (no declarada).
- **Comprobable:** Cumple: criterios observables que permiten decidir si pasa o falla.

### INVEST US-010 — Valoración y código de verificación

- **Independiente:** Parcial: depende de US-066 y de los requisitos comunes de US-051 a US-057; el orden de entrega es libre y varios componentes avanzan en paralelo.
- **Negociable:** Cumple: describe lo que el componente hace y deja abierto el cómo; los nombres vienen del inventario aprobado.
- **Valiosa:** Cumple: permite al generador componer pantallas sin armar la pieza a mano.
- **Estimable:** Parcial: el alcance está descrito; no hay estimación de esfuerzo ni capacidad del equipo.
- **Pequeña:** Cumple con reserva: tamaño reducido; la capacidad del equipo no se declaró.
- **Comprobable:** Cumple: criterios observables que permiten decidir si pasa o falla.

### INVEST US-011 — Carga de archivos

- **Independiente:** Parcial: depende de US-066 y de los requisitos comunes de US-051 a US-057; el orden de entrega es libre y varios componentes avanzan en paralelo.
- **Negociable:** Cumple: describe lo que el componente hace y deja abierto el cómo; los nombres vienen del inventario aprobado.
- **Valiosa:** Cumple: permite al generador componer pantallas sin armar la pieza a mano.
- **Estimable:** Parcial: el alcance está descrito; no hay estimación de esfuerzo ni capacidad del equipo.
- **Pequeña:** Parcial: un componente de complejidad alta; cabe en una iteración solo si la capacidad del equipo lo permite (no declarada).
- **Comprobable:** Cumple: criterios observables que permiten decidir si pasa o falla.

### INVEST US-012 — Formulario declarativo

- **Independiente:** Parcial: depende de US-066 y de los requisitos comunes de US-051 a US-057; el orden de entrega es libre y varios componentes avanzan en paralelo.
- **Negociable:** Cumple: describe lo que el componente hace y deja abierto el cómo; los nombres vienen del inventario aprobado.
- **Valiosa:** Cumple: permite al generador componer pantallas sin armar la pieza a mano.
- **Estimable:** Parcial: el alcance está descrito; no hay estimación de esfuerzo ni capacidad del equipo.
- **Pequeña:** Parcial: un componente de complejidad alta; cabe en una iteración solo si la capacidad del equipo lo permite (no declarada).
- **Comprobable:** Cumple: criterios observables que permiten decidir si pasa o falla.

### INVEST US-013 — Campo, sección y campo de solo lectura

- **Independiente:** Parcial: depende de US-066 y de los requisitos comunes de US-051 a US-057; el orden de entrega es libre y varios componentes avanzan en paralelo.
- **Negociable:** Cumple: describe lo que el componente hace y deja abierto el cómo; los nombres vienen del inventario aprobado.
- **Valiosa:** Cumple: permite al generador componer pantallas sin armar la pieza a mano.
- **Estimable:** Parcial: el alcance está descrito; no hay estimación de esfuerzo ni capacidad del equipo.
- **Pequeña:** Cumple con reserva: tamaño reducido; la capacidad del equipo no se declaró.
- **Comprobable:** Cumple: criterios observables que permiten decidir si pasa o falla.

### INVEST US-014 — Acciones del formulario y autoguardado

- **Independiente:** Parcial: depende de US-066 y de los requisitos comunes de US-051 a US-057; el orden de entrega es libre y varios componentes avanzan en paralelo.
- **Negociable:** Cumple: describe lo que el componente hace y deja abierto el cómo; los nombres vienen del inventario aprobado.
- **Valiosa:** Cumple: permite al generador componer pantallas sin armar la pieza a mano.
- **Estimable:** Parcial: el alcance está descrito; no hay estimación de esfuerzo ni capacidad del equipo.
- **Pequeña:** Cumple con reserva: tamaño reducido; la capacidad del equipo no se declaró.
- **Comprobable:** Cumple: criterios observables que permiten decidir si pasa o falla.

### INVEST US-015 — Tabla genérica

- **Independiente:** Parcial: depende de US-066 y de los requisitos comunes de US-051 a US-057; el orden de entrega es libre y varios componentes avanzan en paralelo.
- **Negociable:** Cumple: describe lo que el componente hace y deja abierto el cómo; los nombres vienen del inventario aprobado.
- **Valiosa:** Cumple: permite al generador componer pantallas sin armar la pieza a mano.
- **Estimable:** Parcial: el alcance está descrito; no hay estimación de esfuerzo ni capacidad del equipo.
- **Pequeña:** Parcial: un componente de complejidad alta; cabe en una iteración solo si la capacidad del equipo lo permite (no declarada).
- **Comprobable:** Cumple: criterios observables que permiten decidir si pasa o falla.

### INVEST US-016 — Paginación y barra de herramientas de tabla

- **Independiente:** Parcial: depende de US-066 y de los requisitos comunes de US-051 a US-057; el orden de entrega es libre y varios componentes avanzan en paralelo.
- **Negociable:** Cumple: describe lo que el componente hace y deja abierto el cómo; los nombres vienen del inventario aprobado.
- **Valiosa:** Cumple: permite al generador componer pantallas sin armar la pieza a mano.
- **Estimable:** Parcial: el alcance está descrito; no hay estimación de esfuerzo ni capacidad del equipo.
- **Pequeña:** Cumple con reserva: tamaño reducido; la capacidad del equipo no se declaró.
- **Comprobable:** Parcial: regla de visibilidad delegada al asistente; se comprueba con la revisión dentro del checklist; los criterios redactados son observables.

### INVEST US-017 — Selector de columnas y chips de filtro

- **Independiente:** Parcial: depende de US-066 y de los requisitos comunes de US-051 a US-057; el orden de entrega es libre y varios componentes avanzan en paralelo.
- **Negociable:** Cumple: describe lo que el componente hace y deja abierto el cómo; los nombres vienen del inventario aprobado.
- **Valiosa:** Cumple: permite al generador componer pantallas sin armar la pieza a mano.
- **Estimable:** Parcial: el alcance está descrito; no hay estimación de esfuerzo ni capacidad del equipo.
- **Pequeña:** Cumple con reserva: tamaño reducido; la capacidad del equipo no se declaró.
- **Comprobable:** Cumple: criterios observables que permiten decidir si pasa o falla.

### INVEST US-018 — Constructor de consultas

- **Independiente:** Parcial: depende de US-066 y de los requisitos comunes de US-051 a US-057; el orden de entrega es libre y varios componentes avanzan en paralelo.
- **Negociable:** Cumple: describe lo que el componente hace y deja abierto el cómo; los nombres vienen del inventario aprobado.
- **Valiosa:** Cumple: permite al generador componer pantallas sin armar la pieza a mano.
- **Estimable:** Parcial: el alcance está descrito; no hay estimación de esfuerzo ni capacidad del equipo.
- **Pequeña:** Parcial: un componente de complejidad alta; cabe en una iteración solo si la capacidad del equipo lo permite (no declarada).
- **Comprobable:** Cumple: criterios observables que permiten decidir si pasa o falla.

### INVEST US-019 — Listas y lista de descripción

- **Independiente:** Parcial: depende de US-066 y de los requisitos comunes de US-051 a US-057; el orden de entrega es libre y varios componentes avanzan en paralelo.
- **Negociable:** Cumple: describe lo que el componente hace y deja abierto el cómo; los nombres vienen del inventario aprobado.
- **Valiosa:** Cumple: permite al generador componer pantallas sin armar la pieza a mano.
- **Estimable:** Parcial: el alcance está descrito; no hay estimación de esfuerzo ni capacidad del equipo.
- **Pequeña:** Cumple con reserva: tamaño reducido; la capacidad del equipo no se declaró.
- **Comprobable:** Cumple: criterios observables que permiten decidir si pasa o falla.

### INVEST US-020 — Árbol expandible

- **Independiente:** Parcial: depende de US-066 y de los requisitos comunes de US-051 a US-057; el orden de entrega es libre y varios componentes avanzan en paralelo.
- **Negociable:** Cumple: describe lo que el componente hace y deja abierto el cómo; los nombres vienen del inventario aprobado.
- **Valiosa:** Cumple: permite al generador componer pantallas sin armar la pieza a mano.
- **Estimable:** Parcial: el alcance está descrito; no hay estimación de esfuerzo ni capacidad del equipo.
- **Pequeña:** Parcial: un componente de complejidad alta; cabe en una iteración solo si la capacidad del equipo lo permite (no declarada).
- **Comprobable:** Cumple: criterios observables que permiten decidir si pasa o falla.

### INVEST US-021 — Selección en árbol y transferencia

- **Independiente:** Parcial: depende de US-066 y de los requisitos comunes de US-051 a US-057; el orden de entrega es libre y varios componentes avanzan en paralelo.
- **Negociable:** Cumple: describe lo que el componente hace y deja abierto el cómo; los nombres vienen del inventario aprobado.
- **Valiosa:** Cumple: permite al generador componer pantallas sin armar la pieza a mano.
- **Estimable:** Parcial: el alcance está descrito; no hay estimación de esfuerzo ni capacidad del equipo.
- **Pequeña:** Cumple con reserva: tamaño reducido; la capacidad del equipo no se declaró.
- **Comprobable:** Cumple: criterios observables que permiten decidir si pasa o falla.

### INVEST US-022 — Estado vacío y lista reordenable

- **Independiente:** Parcial: depende de US-066 y de los requisitos comunes de US-051 a US-057; el orden de entrega es libre y varios componentes avanzan en paralelo.
- **Negociable:** Cumple: describe lo que el componente hace y deja abierto el cómo; los nombres vienen del inventario aprobado.
- **Valiosa:** Cumple: permite al generador componer pantallas sin armar la pieza a mano.
- **Estimable:** Parcial: el alcance está descrito; no hay estimación de esfuerzo ni capacidad del equipo.
- **Pequeña:** Cumple con reserva: tamaño reducido; la capacidad del equipo no se declaró.
- **Comprobable:** Cumple: criterios observables que permiten decidir si pasa o falla.

### INVEST US-023 — Pestañas internas, migas, pasos y acordeón

- **Independiente:** Parcial: depende de US-066 y de los requisitos comunes de US-051 a US-057; el orden de entrega es libre y varios componentes avanzan en paralelo.
- **Negociable:** Cumple: describe lo que el componente hace y deja abierto el cómo; los nombres vienen del inventario aprobado.
- **Valiosa:** Cumple: permite al generador componer pantallas sin armar la pieza a mano.
- **Estimable:** Parcial: el alcance está descrito; no hay estimación de esfuerzo ni capacidad del equipo.
- **Pequeña:** Parcial: agrupa 4 componentes; se propone dividir por componente si el equipo no la completa en una iteración (capacidad no declarada).
- **Comprobable:** Cumple: criterios observables que permiten decidir si pasa o falla.

### INVEST US-024 — Barra lateral

- **Independiente:** Parcial: depende de US-066 y de los requisitos comunes de US-051 a US-057; el orden de entrega es libre y varios componentes avanzan en paralelo.
- **Negociable:** Cumple: describe lo que el componente hace y deja abierto el cómo; los nombres vienen del inventario aprobado.
- **Valiosa:** Cumple: permite al generador componer pantallas sin armar la pieza a mano.
- **Estimable:** Parcial: el alcance está descrito; no hay estimación de esfuerzo ni capacidad del equipo.
- **Pequeña:** Parcial: un componente de complejidad alta; cabe en una iteración solo si la capacidad del equipo lo permite (no declarada).
- **Comprobable:** Cumple: criterios observables que permiten decidir si pasa o falla.

### INVEST US-025 — Barra superior

- **Independiente:** Parcial: depende de US-066 y de los requisitos comunes de US-051 a US-057; el orden de entrega es libre y varios componentes avanzan en paralelo.
- **Negociable:** Cumple: describe lo que el componente hace y deja abierto el cómo; los nombres vienen del inventario aprobado.
- **Valiosa:** Cumple: permite al generador componer pantallas sin armar la pieza a mano.
- **Estimable:** Parcial: el alcance está descrito; no hay estimación de esfuerzo ni capacidad del equipo.
- **Pequeña:** Cumple con reserva: tamaño reducido; la capacidad del equipo no se declaró.
- **Comprobable:** Cumple: criterios observables que permiten decidir si pasa o falla.

### INVEST US-026 — Pestañas de trabajo

- **Independiente:** Parcial: depende de US-066 y de los requisitos comunes de US-051 a US-057; el orden de entrega es libre y varios componentes avanzan en paralelo.
- **Negociable:** Cumple: describe lo que el componente hace y deja abierto el cómo; los nombres vienen del inventario aprobado.
- **Valiosa:** Cumple: permite al generador componer pantallas sin armar la pieza a mano.
- **Estimable:** Parcial: el alcance está descrito; no hay estimación de esfuerzo ni capacidad del equipo.
- **Pequeña:** Parcial: un componente de complejidad alta; cabe en una iteración solo si la capacidad del equipo lo permite (no declarada).
- **Comprobable:** Cumple: criterios observables que permiten decidir si pasa o falla.

### INVEST US-027 — Contenedor de aplicación

- **Independiente:** Parcial: depende de US-066 y de los requisitos comunes de US-051 a US-057; el orden de entrega es libre y varios componentes avanzan en paralelo.
- **Negociable:** Cumple: describe lo que el componente hace y deja abierto el cómo; los nombres vienen del inventario aprobado.
- **Valiosa:** Cumple: permite al generador componer pantallas sin armar la pieza a mano.
- **Estimable:** Parcial: el alcance está descrito; no hay estimación de esfuerzo ni capacidad del equipo.
- **Pequeña:** Parcial: un componente de complejidad alta; cabe en una iteración solo si la capacidad del equipo lo permite (no declarada).
- **Comprobable:** Cumple: criterios observables que permiten decidir si pasa o falla.

### INVEST US-028 — Menú desplegable, botón dividido y enlace

- **Independiente:** Parcial: depende de US-066 y de los requisitos comunes de US-051 a US-057; el orden de entrega es libre y varios componentes avanzan en paralelo.
- **Negociable:** Cumple: describe lo que el componente hace y deja abierto el cómo; los nombres vienen del inventario aprobado.
- **Valiosa:** Cumple: permite al generador componer pantallas sin armar la pieza a mano.
- **Estimable:** Parcial: el alcance está descrito; no hay estimación de esfuerzo ni capacidad del equipo.
- **Pequeña:** Cumple con reserva: tamaño reducido; la capacidad del equipo no se declaró.
- **Comprobable:** Cumple: criterios observables que permiten decidir si pasa o falla.

### INVEST US-029 — Encabezado de página y navegación por anclas

- **Independiente:** Parcial: depende de US-066 y de los requisitos comunes de US-051 a US-057; el orden de entrega es libre y varios componentes avanzan en paralelo.
- **Negociable:** Cumple: describe lo que el componente hace y deja abierto el cómo; los nombres vienen del inventario aprobado.
- **Valiosa:** Cumple: permite al generador componer pantallas sin armar la pieza a mano.
- **Estimable:** Parcial: el alcance está descrito; no hay estimación de esfuerzo ni capacidad del equipo.
- **Pequeña:** Cumple con reserva: tamaño reducido; la capacidad del equipo no se declaró.
- **Comprobable:** Cumple: criterios observables que permiten decidir si pasa o falla.

### INVEST US-030 — Alerta, banner y resultado

- **Independiente:** Parcial: depende de US-066 y de los requisitos comunes de US-051 a US-057; el orden de entrega es libre y varios componentes avanzan en paralelo.
- **Negociable:** Cumple: describe lo que el componente hace y deja abierto el cómo; los nombres vienen del inventario aprobado.
- **Valiosa:** Cumple: permite al generador componer pantallas sin armar la pieza a mano.
- **Estimable:** Parcial: el alcance está descrito; no hay estimación de esfuerzo ni capacidad del equipo.
- **Pequeña:** Cumple con reserva: tamaño reducido; la capacidad del equipo no se declaró.
- **Comprobable:** Cumple: criterios observables que permiten decidir si pasa o falla.

### INVEST US-031 — Confirmación y petición de dato

- **Independiente:** Parcial: depende de US-066 y de los requisitos comunes de US-051 a US-057; el orden de entrega es libre y varios componentes avanzan en paralelo.
- **Negociable:** Cumple: describe lo que el componente hace y deja abierto el cómo; los nombres vienen del inventario aprobado.
- **Valiosa:** Cumple: permite al generador componer pantallas sin armar la pieza a mano.
- **Estimable:** Parcial: el alcance está descrito; no hay estimación de esfuerzo ni capacidad del equipo.
- **Pequeña:** Cumple con reserva: tamaño reducido; la capacidad del equipo no se declaró.
- **Comprobable:** Cumple: criterios observables que permiten decidir si pasa o falla.

### INVEST US-032 — Indicadores de estado, contador, etiqueta y chip

- **Independiente:** Parcial: depende de US-066 y de los requisitos comunes de US-051 a US-057; el orden de entrega es libre y varios componentes avanzan en paralelo.
- **Negociable:** Cumple: describe lo que el componente hace y deja abierto el cómo; los nombres vienen del inventario aprobado.
- **Valiosa:** Cumple: permite al generador componer pantallas sin armar la pieza a mano.
- **Estimable:** Parcial: el alcance está descrito; no hay estimación de esfuerzo ni capacidad del equipo.
- **Pequeña:** Parcial: agrupa 4 componentes; se propone dividir por componente si el equipo no la completa en una iteración (capacidad no declarada).
- **Comprobable:** Parcial: regla de visibilidad con valor 0 delegada al asistente; se comprueba con la revisión dentro del checklist; los criterios redactados son observables.

### INVEST US-033 — Esqueletos prearmados y progreso circular

- **Independiente:** Parcial: depende de US-066 y de los requisitos comunes de US-051 a US-057; el orden de entrega es libre y varios componentes avanzan en paralelo.
- **Negociable:** Cumple: describe lo que el componente hace y deja abierto el cómo; los nombres vienen del inventario aprobado.
- **Valiosa:** Cumple: permite al generador componer pantallas sin armar la pieza a mano.
- **Estimable:** Parcial: el alcance está descrito; no hay estimación de esfuerzo ni capacidad del equipo.
- **Pequeña:** Cumple con reserva: tamaño reducido; la capacidad del equipo no se declaró.
- **Comprobable:** Cumple: criterios observables que permiten decidir si pasa o falla.

### INVEST US-034 — Centro de notificaciones

- **Independiente:** Parcial: depende de US-066 y de los requisitos comunes de US-051 a US-057; el orden de entrega es libre y varios componentes avanzan en paralelo.
- **Negociable:** Cumple: describe lo que el componente hace y deja abierto el cómo; los nombres vienen del inventario aprobado.
- **Valiosa:** Cumple: permite al generador componer pantallas sin armar la pieza a mano.
- **Estimable:** Parcial: el alcance está descrito; no hay estimación de esfuerzo ni capacidad del equipo.
- **Pequeña:** Cumple con reserva: tamaño reducido; la capacidad del equipo no se declaró.
- **Comprobable:** Cumple: criterios observables que permiten decidir si pasa o falla.

### INVEST US-035 — Panel lateral, superficie anclada y menú contextual

- **Independiente:** Parcial: depende de US-066 y de los requisitos comunes de US-051 a US-057; el orden de entrega es libre y varios componentes avanzan en paralelo.
- **Negociable:** Cumple: describe lo que el componente hace y deja abierto el cómo; los nombres vienen del inventario aprobado.
- **Valiosa:** Cumple: permite al generador componer pantallas sin armar la pieza a mano.
- **Estimable:** Parcial: el alcance está descrito; no hay estimación de esfuerzo ni capacidad del equipo.
- **Pequeña:** Cumple con reserva: tamaño reducido; la capacidad del equipo no se declaró.
- **Comprobable:** Cumple: criterios observables que permiten decidir si pasa o falla.

### INVEST US-036 — Hoja inferior, vista ampliada y ayuda de atajos

- **Independiente:** Parcial: depende de US-066 y de los requisitos comunes de US-051 a US-057; el orden de entrega es libre y varios componentes avanzan en paralelo.
- **Negociable:** Cumple: describe lo que el componente hace y deja abierto el cómo; los nombres vienen del inventario aprobado.
- **Valiosa:** Cumple: permite al generador componer pantallas sin armar la pieza a mano.
- **Estimable:** Parcial: el alcance está descrito; no hay estimación de esfuerzo ni capacidad del equipo.
- **Pequeña:** Cumple con reserva: tamaño reducido; la capacidad del equipo no se declaró.
- **Comprobable:** Cumple: criterios observables que permiten decidir si pasa o falla.

### INVEST US-037 — Administrador de ventanas

- **Independiente:** Parcial: depende de US-066 y de los requisitos comunes de US-051 a US-057; el orden de entrega es libre y varios componentes avanzan en paralelo.
- **Negociable:** Cumple: describe lo que el componente hace y deja abierto el cómo; los nombres vienen del inventario aprobado.
- **Valiosa:** Cumple: permite al generador componer pantallas sin armar la pieza a mano.
- **Estimable:** Parcial: el alcance está descrito; no hay estimación de esfuerzo ni capacidad del equipo.
- **Pequeña:** Parcial: un componente de complejidad alta; cabe en una iteración solo si la capacidad del equipo lo permite (no declarada).
- **Comprobable:** Cumple: criterios observables que permiten decidir si pasa o falla.

### INVEST US-038 — Recorrido guiado

- **Independiente:** Parcial: depende de US-066 y de los requisitos comunes de US-051 a US-057; el orden de entrega es libre y varios componentes avanzan en paralelo.
- **Negociable:** Cumple: describe lo que el componente hace y deja abierto el cómo; los nombres vienen del inventario aprobado.
- **Valiosa:** Cumple: permite al generador componer pantallas sin armar la pieza a mano.
- **Estimable:** Parcial: el alcance está descrito; no hay estimación de esfuerzo ni capacidad del equipo.
- **Pequeña:** Parcial: un componente de complejidad alta; cabe en una iteración solo si la capacidad del equipo lo permite (no declarada).
- **Comprobable:** Cumple: criterios observables que permiten decidir si pasa o falla.

### INVEST US-039 — Gráficas de líneas y de barras

- **Independiente:** Parcial: depende de US-066 y de los requisitos comunes de US-051 a US-057; el orden de entrega es libre y varios componentes avanzan en paralelo.
- **Negociable:** Cumple: describe lo que el componente hace y deja abierto el cómo; los nombres vienen del inventario aprobado.
- **Valiosa:** Cumple: permite al generador componer pantallas sin armar la pieza a mano.
- **Estimable:** Parcial: el alcance está descrito; no hay estimación de esfuerzo ni capacidad del equipo.
- **Pequeña:** Parcial: agrupa 4 componentes; se propone dividir por componente si el equipo no la completa en una iteración (capacidad no declarada).
- **Comprobable:** Parcial: cómo se evita que el color sea el único canal de información; los criterios redactados son observables.

### INVEST US-040 — Gráficas de medidor, embudo, cascada y bala

- **Independiente:** Parcial: depende de US-066 y de los requisitos comunes de US-051 a US-057; el orden de entrega es libre y varios componentes avanzan en paralelo.
- **Negociable:** Cumple: describe lo que el componente hace y deja abierto el cómo; los nombres vienen del inventario aprobado.
- **Valiosa:** Cumple: permite al generador componer pantallas sin armar la pieza a mano.
- **Estimable:** Parcial: el alcance está descrito; no hay estimación de esfuerzo ni capacidad del equipo.
- **Pequeña:** Parcial: agrupa 4 componentes; se propone dividir por componente si el equipo no la completa en una iteración (capacidad no declarada).
- **Comprobable:** Parcial: cómo se evita que el color sea el único canal de información; los criterios redactados son observables.

### INVEST US-041 — Gráficas de calor, jerarquía, radar y dispersión

- **Independiente:** Parcial: depende de US-066 y de los requisitos comunes de US-051 a US-057; el orden de entrega es libre y varios componentes avanzan en paralelo.
- **Negociable:** Cumple: describe lo que el componente hace y deja abierto el cómo; los nombres vienen del inventario aprobado.
- **Valiosa:** Cumple: permite al generador componer pantallas sin armar la pieza a mano.
- **Estimable:** Parcial: el alcance está descrito; no hay estimación de esfuerzo ni capacidad del equipo.
- **Pequeña:** Parcial: agrupa 5 componentes; se propone dividir por componente si el equipo no la completa en una iteración (capacidad no declarada).
- **Comprobable:** Parcial: cómo se evita que el color sea el único canal de información; los criterios redactados son observables.

### INVEST US-042 — Leyenda interactiva de gráficas

- **Independiente:** Parcial: depende de US-066 y de los requisitos comunes de US-051 a US-057; el orden de entrega es libre y varios componentes avanzan en paralelo.
- **Negociable:** Cumple: describe lo que el componente hace y deja abierto el cómo; los nombres vienen del inventario aprobado.
- **Valiosa:** Cumple: permite al generador componer pantallas sin armar la pieza a mano.
- **Estimable:** Parcial: el alcance está descrito; no hay estimación de esfuerzo ni capacidad del equipo.
- **Pequeña:** Cumple con reserva: tamaño reducido; la capacidad del equipo no se declaró.
- **Comprobable:** Cumple: criterios observables que permiten decidir si pasa o falla.

### INVEST US-043 — Indicador clave y línea de tiempo

- **Independiente:** Parcial: depende de US-066 y de los requisitos comunes de US-051 a US-057; el orden de entrega es libre y varios componentes avanzan en paralelo.
- **Negociable:** Cumple: describe lo que el componente hace y deja abierto el cómo; los nombres vienen del inventario aprobado.
- **Valiosa:** Cumple: permite al generador componer pantallas sin armar la pieza a mano.
- **Estimable:** Parcial: el alcance está descrito; no hay estimación de esfuerzo ni capacidad del equipo.
- **Pequeña:** Cumple con reserva: tamaño reducido; la capacidad del equipo no se declaró.
- **Comprobable:** Cumple: criterios observables que permiten decidir si pasa o falla.

### INVEST US-044 — Etapas de documento e historial de aprobaciones

- **Independiente:** Parcial: depende de US-066 y de los requisitos comunes de US-051 a US-057; el orden de entrega es libre y varios componentes avanzan en paralelo.
- **Negociable:** Cumple: describe lo que el componente hace y deja abierto el cómo; los nombres vienen del inventario aprobado.
- **Valiosa:** Cumple: permite al generador componer pantallas sin armar la pieza a mano.
- **Estimable:** Parcial: el alcance está descrito; no hay estimación de esfuerzo ni capacidad del equipo.
- **Pequeña:** Cumple con reserva: tamaño reducido; la capacidad del equipo no se declaró.
- **Comprobable:** Cumple: criterios observables que permiten decidir si pasa o falla.

### INVEST US-045 — Comparación de valores y flujo de actividad

- **Independiente:** Parcial: depende de US-066 y de los requisitos comunes de US-051 a US-057; el orden de entrega es libre y varios componentes avanzan en paralelo.
- **Negociable:** Cumple: describe lo que el componente hace y deja abierto el cómo; los nombres vienen del inventario aprobado.
- **Valiosa:** Cumple: permite al generador componer pantallas sin armar la pieza a mano.
- **Estimable:** Parcial: el alcance está descrito; no hay estimación de esfuerzo ni capacidad del equipo.
- **Pequeña:** Cumple con reserva: tamaño reducido; la capacidad del equipo no se declaró.
- **Comprobable:** Cumple: criterios observables que permiten decidir si pasa o falla.

### INVEST US-046 — Hilo de comentarios

- **Independiente:** Parcial: depende de US-066 y de los requisitos comunes de US-051 a US-057; el orden de entrega es libre y varios componentes avanzan en paralelo.
- **Negociable:** Cumple: describe lo que el componente hace y deja abierto el cómo; los nombres vienen del inventario aprobado.
- **Valiosa:** Cumple: permite al generador componer pantallas sin armar la pieza a mano.
- **Estimable:** Parcial: el alcance está descrito; no hay estimación de esfuerzo ni capacidad del equipo.
- **Pequeña:** Cumple con reserva: tamaño reducido; la capacidad del equipo no se declaró.
- **Comprobable:** Cumple: criterios observables que permiten decidir si pasa o falla.

### INVEST US-047 — Separador, disposición, zona desplazable y atajos

- **Independiente:** Parcial: depende de US-066 y de los requisitos comunes de US-051 a US-057; el orden de entrega es libre y varios componentes avanzan en paralelo.
- **Negociable:** Cumple: describe lo que el componente hace y deja abierto el cómo; los nombres vienen del inventario aprobado.
- **Valiosa:** Cumple: permite al generador componer pantallas sin armar la pieza a mano.
- **Estimable:** Parcial: el alcance está descrito; no hay estimación de esfuerzo ni capacidad del equipo.
- **Pequeña:** Parcial: agrupa 4 componentes; se propone dividir por componente si el equipo no la completa en una iteración (capacidad no declarada).
- **Comprobable:** Cumple: criterios observables que permiten decidir si pasa o falla.

### INVEST US-048 — Densidad, cifras y estados en los 26 existentes

- **Independiente:** Parcial: US-051 (la densidad y el objetivo táctil); US-053 (las cifras y los estados); US-066 (el checklist obligatorio).
- **Negociable:** Cumple: expresa la necesidad sin prescribir la implementación.
- **Valiosa:** Cumple: aporta un requisito común que Gestión de proyecto exige para dar por terminado un componente.
- **Estimable:** Parcial: el alcance está descrito; no hay estimación de esfuerzo ni capacidad del equipo.
- **Pequeña:** No cumple: agrupa los 26 componentes existentes; se propone dividir por componente o por familia sin cambiar el alcance.
- **Comprobable:** Cumple: criterios observables que permiten decidir si pasa o falla.

### INVEST US-049 — Textos, pruebas y documentación de los 26 existentes

- **Independiente:** Parcial: US-052 (el diccionario inyectable); US-054 (el catálogo y las capturas); US-056 (los umbrales de pruebas).
- **Negociable:** Cumple: expresa la necesidad sin prescribir la implementación.
- **Valiosa:** Cumple: aporta un requisito común que Gestión de proyecto exige para dar por terminado un componente.
- **Estimable:** Parcial: el alcance está descrito; no hay estimación de esfuerzo ni capacidad del equipo.
- **Pequeña:** No cumple: agrupa los 26 componentes existentes; se propone dividir por componente o por familia sin cambiar el alcance.
- **Comprobable:** Parcial: exenciones a la definición de terminado y alcance de «código modificado»; los criterios redactados son observables.

### INVEST US-050 — Extraer la carcasa y la tabla de la demo

- **Independiente:** Parcial: US-015 (NebulaTable); US-024 (NebulaSidebar); US-025 (NebulaTopbar); US-026 (NebulaTabStrip); US-027 (NebulaAppContainer).
- **Negociable:** Cumple: expresa la necesidad sin prescribir la implementación.
- **Valiosa:** Cumple: aporta un requisito común que Gestión de proyecto exige para dar por terminado un componente.
- **Estimable:** Parcial: el alcance está descrito; no hay estimación de esfuerzo ni capacidad del equipo.
- **Pequeña:** Cumple con reserva: tamaño reducido; la capacidad del equipo no se declaró.
- **Comprobable:** Cumple: criterios observables que permiten decidir si pasa o falla.

### INVEST US-051 — Densidad cómoda y compacta, y objetivo táctil mínimo

- **Independiente:** Cumple: sin dependencias de otras historias; la usan las historias de componentes.
- **Negociable:** Cumple: expresa la necesidad sin prescribir la implementación.
- **Valiosa:** Cumple: aporta un requisito común que Gestión de proyecto exige para dar por terminado un componente.
- **Estimable:** Parcial: el alcance está descrito; no hay estimación de esfuerzo ni capacidad del equipo.
- **Pequeña:** Cumple con reserva: tamaño reducido; la capacidad del equipo no se declaró.
- **Comprobable:** Parcial: navegadores móviles que cuentan como móvil; los criterios redactados son observables.

### INVEST US-052 — Textos traducibles

- **Independiente:** Cumple: sin dependencias de otras historias; la usan las historias de componentes.
- **Negociable:** Cumple: expresa la necesidad sin prescribir la implementación.
- **Valiosa:** Cumple: aporta un requisito común que Gestión de proyecto exige para dar por terminado un componente.
- **Estimable:** Parcial: el alcance está descrito; no hay estimación de esfuerzo ni capacidad del equipo.
- **Pequeña:** Cumple con reserva: tamaño reducido; la capacidad del equipo no se declaró.
- **Comprobable:** Parcial: variante del español por defecto y monedas por idioma; los criterios redactados son observables.

### INVEST US-053 — Cifras tabulares y estados sobre cuatro tonos

- **Independiente:** Parcial: US-067 (el catálogo de sub-estados).
- **Negociable:** Cumple: expresa la necesidad sin prescribir la implementación.
- **Valiosa:** Cumple: aporta un requisito común que Gestión de proyecto exige para dar por terminado un componente.
- **Estimable:** Parcial: el alcance está descrito; no hay estimación de esfuerzo ni capacidad del equipo.
- **Pequeña:** Cumple con reserva: tamaño reducido; la capacidad del equipo no se declaró.
- **Comprobable:** Parcial: contenido del catálogo de sub-estados; los criterios redactados son observables.

### INVEST US-054 — Catálogo y regresión visual

- **Independiente:** Parcial: US-066 (el checklist obligatorio).
- **Negociable:** Cumple: expresa la necesidad sin prescribir la implementación.
- **Valiosa:** Cumple: aporta un requisito común que Gestión de proyecto exige para dar por terminado un componente.
- **Estimable:** Parcial: el alcance está descrito; no hay estimación de esfuerzo ni capacidad del equipo.
- **Pequeña:** Cumple con reserva: tamaño reducido; la capacidad del equipo no se declaró.
- **Comprobable:** Cumple: criterios observables que permiten decidir si pasa o falla.

### INVEST US-055 — Auditoría de accesibilidad

- **Independiente:** Cumple: sin dependencias de otras historias; la usan las historias de componentes.
- **Negociable:** Cumple: expresa la necesidad sin prescribir la implementación.
- **Valiosa:** Cumple: aporta un requisito común que Gestión de proyecto exige para dar por terminado un componente.
- **Estimable:** Parcial: el alcance está descrito; no hay estimación de esfuerzo ni capacidad del equipo.
- **Pequeña:** Cumple con reserva: tamaño reducido; la capacidad del equipo no se declaró.
- **Comprobable:** Parcial: herramientas de auditoría; los criterios redactados son observables.

### INVEST US-056 — Umbrales de cobertura y mutación

- **Independiente:** Cumple: sin dependencias de otras historias; la usan las historias de componentes.
- **Negociable:** Cumple: expresa la necesidad sin prescribir la implementación.
- **Valiosa:** Cumple: aporta un requisito común que Gestión de proyecto exige para dar por terminado un componente.
- **Estimable:** Parcial: el alcance está descrito; no hay estimación de esfuerzo ni capacidad del equipo.
- **Pequeña:** Cumple con reserva: tamaño reducido; la capacidad del equipo no se declaró.
- **Comprobable:** Parcial: alcance de «código modificado» (línea o archivo); los criterios redactados son observables.

### INVEST US-057 — Presupuesto de rendimiento

- **Independiente:** Cumple: sin dependencias de otras historias; la usan las historias de componentes.
- **Negociable:** Cumple: expresa la necesidad sin prescribir la implementación.
- **Valiosa:** Cumple: aporta un requisito común que Gestión de proyecto exige para dar por terminado un componente.
- **Estimable:** Parcial: el alcance está descrito; no hay estimación de esfuerzo ni capacidad del equipo.
- **Pequeña:** Cumple con reserva: tamaño reducido; la capacidad del equipo no se declaró.
- **Comprobable:** Parcial: consecuencia de superar el presupuesto y equipo de referencia de 60 fps; los criterios redactados son observables.

### INVEST US-058 — Empaquetado y publicación

- **Independiente:** Parcial: US-056 (el pipeline en verde con los umbrales de pruebas); US-066 (el checklist obligatorio).
- **Negociable:** Cumple: expresa la necesidad sin prescribir la implementación.
- **Valiosa:** Cumple: aporta un requisito común que Gestión de proyecto exige para dar por terminado un componente.
- **Estimable:** Parcial: el alcance está descrito; no hay estimación de esfuerzo ni capacidad del equipo.
- **Pequeña:** Cumple con reserva: tamaño reducido; la capacidad del equipo no se declaró.
- **Comprobable:** Parcial: compatibilidad debida a terceros y resultado de la verificación del scope @nebula; los criterios redactados son observables.

### INVEST US-059 — Gobierno de diseño por ADR

- **Independiente:** Parcial: US-066 (el checklist obligatorio que sustituye al ADR por componente).
- **Negociable:** Cumple: expresa la necesidad sin prescribir la implementación.
- **Valiosa:** Cumple: aporta un requisito común que Gestión de proyecto exige para dar por terminado un componente.
- **Estimable:** Parcial: el alcance está descrito; no hay estimación de esfuerzo ni capacidad del equipo.
- **Pequeña:** Cumple con reserva: tamaño reducido; la capacidad del equipo no se declaró.
- **Comprobable:** Cumple: criterios observables que permiten decidir si pasa o falla.

### INVEST US-060 — Iconografía

- **Independiente:** Cumple: sin dependencias de otras historias; la usan las historias de componentes.
- **Negociable:** Cumple: expresa la necesidad sin prescribir la implementación.
- **Valiosa:** Cumple: aporta un requisito común que Gestión de proyecto exige para dar por terminado un componente.
- **Estimable:** Parcial: el alcance está descrito; no hay estimación de esfuerzo ni capacidad del equipo.
- **Pequeña:** Cumple con reserva: tamaño reducido; la capacidad del equipo no se declaró.
- **Comprobable:** Cumple: criterios observables que permiten decidir si pasa o falla.

### INVEST US-061 — Gantt, agenda de recursos y organigrama

- **Independiente:** Parcial: depende de US-066 y de los requisitos comunes de US-051 a US-057; el orden de entrega es libre y varios componentes avanzan en paralelo.
- **Negociable:** Cumple: describe lo que el componente hace y deja abierto el cómo; los nombres vienen del inventario aprobado.
- **Valiosa:** Cumple: permite al generador componer pantallas sin armar la pieza a mano.
- **Estimable:** Parcial: el alcance está descrito; no hay estimación de esfuerzo ni capacidad del equipo.
- **Pequeña:** Parcial: agrupa 3 componentes, 3 de complejidad alta; se propone dividir por componente si el equipo no la completa en una iteración (capacidad no declarada).
- **Comprobable:** Cumple: criterios observables que permiten decidir si pasa o falla.

### INVEST US-062 — Editor de texto enriquecido y editor de flujos

- **Independiente:** Parcial: depende de US-066 y de los requisitos comunes de US-051 a US-057; el orden de entrega es libre y varios componentes avanzan en paralelo.
- **Negociable:** Cumple: describe lo que el componente hace y deja abierto el cómo; los nombres vienen del inventario aprobado.
- **Valiosa:** Cumple: permite al generador componer pantallas sin armar la pieza a mano.
- **Estimable:** Parcial: el alcance está descrito; no hay estimación de esfuerzo ni capacidad del equipo.
- **Pequeña:** Parcial: agrupa 2 componentes, 2 de complejidad alta; se propone dividir por componente si el equipo no la completa en una iteración (capacidad no declarada).
- **Comprobable:** Cumple: criterios observables que permiten decidir si pasa o falla.

### INVEST US-063 — Tablas virtualizada, dinámica y de renglones editables

- **Independiente:** Parcial: depende de US-066 y de los requisitos comunes de US-051 a US-057; el orden de entrega es libre y varios componentes avanzan en paralelo.
- **Negociable:** Cumple: describe lo que el componente hace y deja abierto el cómo; los nombres vienen del inventario aprobado.
- **Valiosa:** Cumple: permite al generador componer pantallas sin armar la pieza a mano.
- **Estimable:** Parcial: el alcance está descrito; no hay estimación de esfuerzo ni capacidad del equipo.
- **Pequeña:** Parcial: agrupa 3 componentes, 3 de complejidad alta; se propone dividir por componente si el equipo no la completa en una iteración (capacidad no declarada).
- **Comprobable:** Cumple: criterios observables que permiten decidir si pasa o falla.

### INVEST US-064 — Tablero de widgets y paleta de comandos

- **Independiente:** Parcial: depende de US-066 y de los requisitos comunes de US-051 a US-057; el orden de entrega es libre y varios componentes avanzan en paralelo.
- **Negociable:** Cumple: describe lo que el componente hace y deja abierto el cómo; los nombres vienen del inventario aprobado.
- **Valiosa:** Cumple: permite al generador componer pantallas sin armar la pieza a mano.
- **Estimable:** Parcial: el alcance está descrito; no hay estimación de esfuerzo ni capacidad del equipo.
- **Pequeña:** Parcial: agrupa 2 componentes, 2 de complejidad alta; se propone dividir por componente si el equipo no la completa en una iteración (capacidad no declarada).
- **Comprobable:** Cumple: criterios observables que permiten decidir si pasa o falla.

### INVEST US-065 — Vista de impresión y visor de documentos

- **Independiente:** Parcial: depende de US-066 y de los requisitos comunes de US-051 a US-057; el orden de entrega es libre y varios componentes avanzan en paralelo.
- **Negociable:** Cumple: describe lo que el componente hace y deja abierto el cómo; los nombres vienen del inventario aprobado.
- **Valiosa:** Cumple: permite al generador componer pantallas sin armar la pieza a mano.
- **Estimable:** Parcial: el alcance está descrito; no hay estimación de esfuerzo ni capacidad del equipo.
- **Pequeña:** Cumple con reserva: tamaño reducido; la capacidad del equipo no se declaró.
- **Comprobable:** Cumple: criterios observables que permiten decidir si pasa o falla.

### INVEST US-066 — Checklist obligatorio de validación

- **Independiente:** Cumple: sin dependencias de otras historias; la usan las historias de componentes.
- **Negociable:** Cumple: expresa la necesidad sin prescribir la implementación.
- **Valiosa:** Cumple: aporta un requisito común que Gestión de proyecto exige para dar por terminado un componente.
- **Estimable:** Parcial: el alcance está descrito; no hay estimación de esfuerzo ni capacidad del equipo.
- **Pequeña:** Cumple con reserva: tamaño reducido; la capacidad del equipo no se declaró.
- **Comprobable:** Parcial: contenido del checklist, que aún no existe; los criterios redactados son observables.

### INVEST US-067 — Catálogo de sub-estados

- **Independiente:** Cumple: sin dependencias de otras historias; la usan las historias de componentes.
- **Negociable:** Cumple: expresa la necesidad sin prescribir la implementación.
- **Valiosa:** Cumple: aporta un requisito común que Gestión de proyecto exige para dar por terminado un componente.
- **Estimable:** Parcial: el alcance está descrito; no hay estimación de esfuerzo ni capacidad del equipo.
- **Pequeña:** Cumple con reserva: tamaño reducido; la capacidad del equipo no se declaró.
- **Comprobable:** Parcial: contenido del catálogo, que aún no existe; los criterios redactados son observables.

### INVEST US-068 — Guías y manuales públicos

- **Independiente:** Parcial: US-058 (la publicación de la librería).
- **Negociable:** Cumple: expresa la necesidad sin prescribir la implementación.
- **Valiosa:** Cumple: aporta un requisito común que Gestión de proyecto exige para dar por terminado un componente.
- **Estimable:** Parcial: el alcance está descrito; no hay estimación de esfuerzo ni capacidad del equipo.
- **Pequeña:** Cumple con reserva: tamaño reducido; la capacidad del equipo no se declaró.
- **Comprobable:** Parcial: compatibilidad debida a terceros; los criterios redactados son observables.

### INVEST US-069 — Adopción de los componentes por la demo

- **Independiente:** Parcial: US-012 (NebulaForm); US-015 (NebulaTable); US-024 (NebulaSidebar); US-025 (NebulaTopbar); US-026 (NebulaTabStrip); US-050 (la extracción de la carcasa y la tabla).
- **Negociable:** Cumple: expresa la necesidad sin prescribir la implementación.
- **Valiosa:** Cumple: aporta un requisito común que Gestión de proyecto exige para dar por terminado un componente.
- **Estimable:** Parcial: el alcance está descrito; no hay estimación de esfuerzo ni capacidad del equipo.
- **Pequeña:** Cumple con reserva: tamaño reducido; la capacidad del equipo no se declaró.
- **Comprobable:** Cumple: criterios observables que permiten decidir si pasa o falla.

### INVEST US-070 — Formatos regionales

- **Independiente:** Cumple: sin dependencias de otras historias; la usan las historias de componentes.
- **Negociable:** Cumple: expresa la necesidad sin prescribir la implementación.
- **Valiosa:** Cumple: aporta un requisito común que Gestión de proyecto exige para dar por terminado un componente.
- **Estimable:** Parcial: el alcance está descrito; no hay estimación de esfuerzo ni capacidad del equipo.
- **Pequeña:** Cumple con reserva: tamaño reducido; la capacidad del equipo no se declaró.
- **Comprobable:** Parcial: variante del español por defecto y monedas; los criterios redactados son observables.

## Afirmaciones por categoría

- **Fuentes** (8): FU-001, FU-002, FU-003, FU-004, FU-005, FU-006, FU-007, FU-008.
- **Decisiones confirmadas** (57): DEC-001, DEC-002, DEC-003, DEC-004, DEC-005, DEC-006, DEC-007, DEC-008, DEC-009, DEC-010, DEC-011, DEC-012, DEC-013, DEC-014, DEC-015, DEC-016, DEC-017, DEC-018, DEC-019, DEC-020, DEC-021, DEC-022, DEC-023, DEC-024, DEC-025, DEC-026, DEC-027, DEC-028, DEC-029, DEC-030, DEC-031, DEC-032, DEC-033, DEC-034, DEC-035, DEC-036, DEC-037, DEC-038, DEC-039, DEC-040, DEC-041, DEC-042, DEC-043, DEC-044, DEC-045, DEC-046, DEC-047, DEC-048, DEC-049, DEC-050, DEC-051, DEC-052, DEC-053, DEC-054, DEC-055, DEC-056, DEC-057.
- **Evidencia del sistema** (10): EV-001 (CORROBORADA), EV-002 (PARCIAL), EV-003 (CORROBORADA), EV-004 (PARCIAL), EV-005 (CORROBORADA), EV-006 (CORROBORADA), EV-007 (PARCIAL), EV-008 (PARCIAL), EV-009 (PARCIAL), EV-010 (CORROBORADA).
- **Reglas de negocio confirmadas** (16): RN-001, RN-002, RN-003, RN-004, RN-005, RN-006, RN-007, RN-008, RN-009, RN-010, RN-011, RN-012, RN-013, RN-014, RN-015, RN-016.
- **Afirmaciones: negocio** (8): AF-001, AF-002, AF-004, AF-005, AF-007, AF-008, AF-011, AF-012.
- **Afirmaciones: inferencia** (3): AF-003, AF-006, AF-010.
- **Afirmaciones: futuro** (1): AF-009.
- **Preguntas resueltas** (32): Q-001, Q-002, Q-003, Q-004, Q-005, Q-006, Q-007, Q-008, Q-009, Q-010, Q-011, Q-012, Q-013, Q-014, Q-015, Q-016, Q-017, Q-018, Q-019, Q-020, Q-021, Q-022, Q-023, Q-024, Q-025, Q-026, Q-027, Q-028, Q-029, Q-030, Q-031, Q-032.

Las afirmaciones del sistema son evidencia de lectura de código (revisión main@e28eeeb); ninguna demuestra uso en producción. Las inferencias AF-003, AF-006 y AF-010 no se afirman en el documento limpio.

## Respaldo de cada historia

| Historia | Afirmaciones del esqueleto | Respaldo |
|---|---|---|
| US-001 | E-55 | DEC-025, DEC-033, DEC-035, DEC-047, FU-007, RN-012 |
| US-002 | E-56 | DEC-025, DEC-033, DEC-035, DEC-047, FU-007, RN-012 |
| US-003 | E-57, E-111 | DEC-025, DEC-033, DEC-035, DEC-047, FU-007, RN-012 |
| US-004 | E-58, E-110 | DEC-025, DEC-033, DEC-035, DEC-038, DEC-047, DEC-056, FU-007, Q-013, Q-031, RN-012 |
| US-005 | E-59 | DEC-025, DEC-033, DEC-035, DEC-047, FU-007, RN-012 |
| US-006 | E-60 | DEC-014, DEC-025, DEC-033, DEC-035, DEC-047, FU-007, RN-012 |
| US-007 | E-61 | DEC-025, DEC-033, DEC-035, DEC-037, DEC-047, DEC-052, FU-007, Q-012, Q-027, RN-012 |
| US-008 | E-62 | DEC-025, DEC-033, DEC-035, DEC-047, FU-007, RN-012 |
| US-009 | E-63 | DEC-025, DEC-033, DEC-035, DEC-047, FU-007, RN-012 |
| US-010 | E-64 | DEC-025, DEC-033, DEC-035, DEC-047, FU-007, RN-012 |
| US-011 | E-65, E-109 | DEC-025, DEC-033, DEC-035, DEC-037, DEC-047, DEC-052, FU-007, Q-012, Q-027, RN-012 |
| US-012 | E-66 | DEC-017, DEC-025, DEC-033, DEC-035, DEC-037, DEC-047, FU-007, Q-012, RN-012 |
| US-013 | E-67 | DEC-025, DEC-033, DEC-035, DEC-047, FU-007, RN-012 |
| US-014 | E-68 | DEC-025, DEC-033, DEC-035, DEC-037, DEC-047, DEC-052, FU-007, Q-012, Q-027, RN-012 |
| US-015 | E-69, E-104 | DEC-025, DEC-033, DEC-035, DEC-039, DEC-044, DEC-047, FU-007, Q-010, RN-012 |
| US-016 | E-70, E-102, E-103 | DEC-025, DEC-033, DEC-035, DEC-044, DEC-045, DEC-047, FU-005, FU-007, Q-011, RN-012 |
| US-017 | E-71 | DEC-025, DEC-033, DEC-035, DEC-037, DEC-047, DEC-052, FU-007, Q-012, Q-027, RN-012 |
| US-018 | E-72, E-105 | DEC-025, DEC-033, DEC-035, DEC-039, DEC-044, DEC-047, FU-007, Q-010, RN-012 |
| US-019 | E-73 | DEC-025, DEC-033, DEC-035, DEC-047, FU-007, RN-012 |
| US-020 | E-74 | DEC-025, DEC-033, DEC-035, DEC-047, FU-007, RN-012 |
| US-021 | E-75 | DEC-025, DEC-033, DEC-035, DEC-047, FU-007, RN-012 |
| US-022 | E-76 | DEC-025, DEC-033, DEC-035, DEC-039, DEC-047, FU-007, RN-012 |
| US-023 | E-77 | DEC-025, DEC-033, DEC-035, DEC-047, FU-007, RN-012 |
| US-024 | E-78 | DEC-025, DEC-033, DEC-035, DEC-047, FU-007, RN-012 |
| US-025 | E-79 | DEC-025, DEC-033, DEC-035, DEC-047, FU-007, RN-012 |
| US-026 | E-80 | DEC-025, DEC-033, DEC-035, DEC-047, FU-007, RN-012 |
| US-027 | E-81 | DEC-025, DEC-033, DEC-034, DEC-035, DEC-047, DEC-048, FU-007, Q-023, RN-012 |
| US-028 | E-82 | DEC-025, DEC-033, DEC-035, DEC-047, FU-007, RN-012 |
| US-029 | E-83 | DEC-025, DEC-033, DEC-035, DEC-047, FU-007, RN-012 |
| US-030 | E-84 | DEC-025, DEC-033, DEC-035, DEC-047, FU-007, RN-012 |
| US-031 | E-85 | DEC-025, DEC-033, DEC-035, DEC-047, FU-007, RN-012 |
| US-032 | E-86, E-106, E-107, E-108 | DEC-012, DEC-025, DEC-033, DEC-035, DEC-045, DEC-047, DEC-054, FU-007, Q-011, RN-002, RN-012 |
| US-033 | E-87 | DEC-025, DEC-033, DEC-035, DEC-047, FU-007, RN-012 |
| US-034 | E-88 | DEC-025, DEC-033, DEC-035, DEC-047, FU-007, RN-012 |
| US-035 | E-89 | DEC-025, DEC-033, DEC-035, DEC-047, FU-007, RN-012 |
| US-036 | E-90, E-113 | DEC-025, DEC-033, DEC-035, DEC-040, DEC-047, DEC-053, FU-007, Q-015, Q-028, RN-012 |
| US-037 | E-91, E-112 | DEC-025, DEC-033, DEC-035, DEC-039, DEC-047, FU-007, Q-014, RN-012 |
| US-038 | E-92 | DEC-025, DEC-033, DEC-035, DEC-039, DEC-047, FU-007, RN-012 |
| US-039 | E-93, E-114, E-158 | DEC-025, DEC-033, DEC-035, DEC-041, DEC-047, FU-007, Q-016, RN-012 |
| US-040 | E-94 | DEC-025, DEC-033, DEC-035, DEC-041, DEC-047, FU-007, RN-012 |
| US-041 | E-95 | DEC-025, DEC-033, DEC-035, DEC-041, DEC-047, FU-007, RN-012 |
| US-042 | E-96, E-116 | DEC-025, DEC-033, DEC-035, DEC-047, FU-002, FU-007, RN-012 |
| US-043 | E-97 | DEC-025, DEC-033, DEC-035, DEC-047, FU-007, RN-012 |
| US-044 | E-98, E-115 | DEC-025, DEC-033, DEC-035, DEC-047, DEC-054, FU-007, RN-002, RN-007, RN-012 |
| US-045 | E-99 | DEC-025, DEC-033, DEC-035, DEC-047, FU-007, RN-012 |
| US-046 | E-100 | DEC-025, DEC-033, DEC-035, DEC-037, DEC-047, DEC-052, FU-007, Q-012, Q-027, RN-012 |
| US-047 | E-101 | DEC-025, DEC-033, DEC-035, DEC-047, FU-007, RN-012 |
| US-048 | E-117, E-118 | DEC-026, DEC-043, DEC-054, RN-002, RN-003, RN-004, RN-015 |
| US-049 | E-119, E-120 | DEC-026, DEC-043, DEC-046, RN-006, RN-010, RN-015 |
| US-050 | E-121 | DEC-017, DEC-034, DEC-049, FU-007, RN-007 |
| US-051 | E-123, E-124, E-125, E-126 | DEC-007, DEC-009, DEC-057, FU-005, Q-032, RN-004 |
| US-052 | E-127, E-128 | DEC-014, RN-010 |
| US-053 | E-129, E-130, E-131, E-160 | DEC-011, DEC-012, DEC-054, Q-017, Q-029, RN-002, RN-003 |
| US-054 | E-132, E-133 | DEC-016, DEC-042, FU-005, Q-019 |
| US-055 | E-134, E-135, E-136 | DEC-008, DEC-046, DEC-055, FU-004, Q-020, Q-030, RN-011 |
| US-056 | E-137, E-138 | DEC-015, DEC-046, RN-006 |
| US-057 | E-139, E-140, E-141, E-159 | DEC-019, DEC-023, DEC-030, Q-021, RN-013 |
| US-058 | E-142, E-143, E-144 | DEC-004, DEC-005, DEC-006, DEC-018, DEC-020, RN-005, RN-008, RN-009 |
| US-059 | E-145 | DEC-010, DEC-024, DEC-035, RN-001 |
| US-060 | E-146 | DEC-013, RN-014 |
| US-061 | E-147 | DEC-022, DEC-031, DEC-035, DEC-050, DEC-051, FU-007, Q-026, RN-012 |
| US-062 | E-148 | DEC-022, DEC-031, DEC-035, DEC-050, DEC-051, FU-007, Q-026, RN-012 |
| US-063 | E-149 | DEC-031, DEC-035, DEC-050, DEC-051, FU-007, Q-026, RN-012 |
| US-064 | E-150 | DEC-022, DEC-031, DEC-035, DEC-050, DEC-051, FU-007, Q-026, RN-012 |
| US-065 | E-151, E-152 | DEC-035, DEC-040, DEC-050, DEC-053, FU-007, Q-028, RN-012 |
| US-066 | E-153 | DEC-035, DEC-044, DEC-045, Q-009 |
| US-067 | E-154 | DEC-012, DEC-054, Q-029 |
| US-068 | E-155 | DEC-036, Q-006 |
| US-069 | E-122, E-156 | DEC-033, DEC-049, Q-024 |
| US-070 | E-157 | DEC-038, DEC-056, Q-013, Q-031 |

Respaldo transversal del Epic y de las Features: E-52 y E-53 (DEC-001, DEC-002, DEC-025, DEC-026, DEC-050, DEC-035, DEC-036, DEC-054).

## Pendientes y decisiones por confirmar

- Ninguna pregunta quedó diferida ni abierta; las 32 preguntas están resueltas y ninguna decisión ni regla está pendiente.
- Acción de Gestión de proyecto: verificar y reservar el scope @nebula en npm (DEC-006, RN-009). Sin fecha. Si estuviera ocupado, un ADR elegiría otro nombre antes de la primera publicación (US-058).
- Elaboración del checklist obligatorio (DEC-035) y del catálogo de sub-estados (DEC-054) por el asistente de la sesión, y su aprobación por Gestión de proyecto. Aún no existen (US-066, US-067).
- Reglas de visibilidad de NebulaPagination y NebulaCounterBadge, delegadas al asistente (DEC-045); Gestión de proyecto las revisa dentro del checklist (US-016, US-032, US-066).
- Aprobación humana del documento: ninguna persona lo ha aprobado.

## Contradicciones

- Cinco tonos (ADR 0006, constitución y la lista antigua) frente a cuatro tonos (DESIGN.md §3.4): resuelta por Gestión de proyecto a cuatro tonos con sub-estados (DEC-012, DEC-054). El documento escribe cuatro tonos. Persisten fuentes que dicen cinco: la fila 63 (NebulaTag) del inventario aprobado v2 dice «cinco tonos», y DESIGN.md y las ADR pueden seguir diciéndolo mientras no se escriba el ADR que sustituya al 0006; no consta que se haya escrito.
- 44 px frente a 24×24 px de objetivo táctil: resuelta por Gestión de proyecto a 24×24 px CSS (DEC-057). Los 44 px del ADR 0010 y de la constitución dejan de ser requisito.
- Impresión y PDF fuera de la v1 frente a NebulaLightbox con documento: resuelta con NebulaPrintView y NebulaDocumentViewer; NebulaLightbox solo imágenes (DEC-040, DEC-053).
- Conteo de «100 nuevos» con piezas de la demo: resuelta, los diez «de allá» están dentro de los 100 y el total es 138 (DEC-050).
- La nota llama «hechos verificables» a la línea base de aproximadamente 13 % de cobertura y 17 % de mutación; la revisión del repositorio no pudo verificarla (EV-007).

## Omitido por falta de confirmación

Lo siguiente no está confirmado y por eso no aparece en los párrafos del documento limpio. Cada punto indica la historia que quedaría afectada.

| Punto omitido | Motivo | Historias afectadas |
|---|---|---|
| Prioridad por categoría (Alta, Media o Baja) | Gestión de proyecto no la proporcionó (Q-004); el campo dice «No proporcionado» | US-001 a US-070 |
| Capacidad del equipo y estimación de esfuerzo | No se indicó capacidad ni estimación (Q-005); sin ellas «Estimable» y «Pequeña» quedan parciales en INVEST | US-001 a US-070 |
| Compatibilidad que se debe a terceros | No se respondió (Q-006) | US-058, US-068 |
| Monedas que debe soportar NebulaCurrencyInput y variante del español por defecto | No se dieron (Q-013, Q-031) | US-003, US-052, US-070 |
| Consecuencia de superar el presupuesto de rendimiento | No se respondió (Q-021): no está dicho si se bloquea la integración | US-057 |
| Equipo de referencia para los 60 fps | No se respondió (Q-021); US-057 solo menciona los 60 fps como referencia | US-057 |
| Navegadores móviles que cuentan como móvil (Safari en iPhone, Chrome en Android) | No se respondió (Q-014, Q-032) | US-051 |
| Exenciones a la definición de terminado de los 26 existentes | No se respondió (Q-018) | US-048, US-049 |
| Alcance de «código modificado» para el umbral (línea, archivo o componente) | No se respondió (Q-018) | US-049, US-056 |
| Cómo se evita que el color sea el único canal de información en las gráficas | No se respondió (Q-016) | US-039, US-040, US-041, US-042 |
| Contenido del catálogo de sub-estados | Lo elabora el asistente y lo aprueba Gestión de proyecto; aún no existe (Q-029) | US-053, US-067 |
| Contenido del checklist obligatorio | Lo elabora el asistente y lo aprueba Gestión de proyecto; aún no existe (Q-009) | US-066 y todas las historias de componentes |
| Regla concreta de visibilidad de NebulaPagination y de NebulaCounterBadge | Delegada al asistente (Q-011); los criterios solo recogen la delegación y la cifra 99+ | US-016, US-032 |
| Herramientas de la auditoría de accesibilidad | No se indicaron (Q-020) | US-055 |
| Quién propone y redacta los ADR hoy y quién es el encargado de turno | No tiene nombre definido (Q-022) | US-059 |
| Un ejemplo de pantalla concreta que hoy no se puede componer | No se dio (Q-007) | Epic |
| Resultado de la verificación del scope @nebula en npm | Acción de Gestión de proyecto, sin fecha (DEC-006) | US-058 |
| Descripción funcional de los diez componentes de mayor complejidad más allá del inventario | Solo existe la descripción de una frase del inventario aprobado (Q-026) | US-061 a US-064 |
| Orden de entrega y plazos | No hay plazo; el orden es libre y varios componentes avanzan en paralelo (Q-004, DEC-032) | US-061 a US-064 |
| Citas literales de las respuestas de Gestión de proyecto (por ejemplo «aprobada, ya la había revisado antes», «lo dejo a tu criterio», «apruebo el inventario», «obviamente son componentes», «esto ya supera los 100, no pasa nada, entre más mejor» y «sustituir la N por Nebula al inicio de todo») | Son la forma en que se respondió y no un requisito; su contenido está recogido en las decisiones confirmadas | Epic, US-016, US-032 |
| Criterio reforzado de 44×44 px (WCAG 2.5.5, nivel AAA) | Gestión de proyecto lo descartó como requisito (Q-032) | US-051 |

Los vacíos que el esqueleto ubica en el documento de entendimiento (por ejemplo E-14, compatibilidad para terceros) los atiende el otro redactor.

## Estado por historia

Todas las historias están «Listo»: están redactadas con lo que consta y un dato que falta no bloquea una historia. Ninguna depende de otra «Bloqueado».

| Historia | Estado | Vacíos omitidos que la rodean |
|---|---|---|
| US-001 | Listo | ninguno propio; prioridad y estimación comunes a todas |
| US-002 | Listo | ninguno propio; prioridad y estimación comunes a todas |
| US-003 | Listo | monedas que debe soportar NebulaCurrencyInput |
| US-004 | Listo | ninguno propio; prioridad y estimación comunes a todas |
| US-005 | Listo | ninguno propio; prioridad y estimación comunes a todas |
| US-006 | Listo | ninguno propio; prioridad y estimación comunes a todas |
| US-007 | Listo | ninguno propio; prioridad y estimación comunes a todas |
| US-008 | Listo | ninguno propio; prioridad y estimación comunes a todas |
| US-009 | Listo | ninguno propio; prioridad y estimación comunes a todas |
| US-010 | Listo | ninguno propio; prioridad y estimación comunes a todas |
| US-011 | Listo | ninguno propio; prioridad y estimación comunes a todas |
| US-012 | Listo | ninguno propio; prioridad y estimación comunes a todas |
| US-013 | Listo | ninguno propio; prioridad y estimación comunes a todas |
| US-014 | Listo | ninguno propio; prioridad y estimación comunes a todas |
| US-015 | Listo | ninguno propio; prioridad y estimación comunes a todas |
| US-016 | Listo | regla de visibilidad delegada al asistente; se comprueba con la revisión dentro del checklist |
| US-017 | Listo | ninguno propio; prioridad y estimación comunes a todas |
| US-018 | Listo | ninguno propio; prioridad y estimación comunes a todas |
| US-019 | Listo | ninguno propio; prioridad y estimación comunes a todas |
| US-020 | Listo | ninguno propio; prioridad y estimación comunes a todas |
| US-021 | Listo | ninguno propio; prioridad y estimación comunes a todas |
| US-022 | Listo | ninguno propio; prioridad y estimación comunes a todas |
| US-023 | Listo | ninguno propio; prioridad y estimación comunes a todas |
| US-024 | Listo | ninguno propio; prioridad y estimación comunes a todas |
| US-025 | Listo | ninguno propio; prioridad y estimación comunes a todas |
| US-026 | Listo | ninguno propio; prioridad y estimación comunes a todas |
| US-027 | Listo | ninguno propio; prioridad y estimación comunes a todas |
| US-028 | Listo | ninguno propio; prioridad y estimación comunes a todas |
| US-029 | Listo | ninguno propio; prioridad y estimación comunes a todas |
| US-030 | Listo | ninguno propio; prioridad y estimación comunes a todas |
| US-031 | Listo | ninguno propio; prioridad y estimación comunes a todas |
| US-032 | Listo | regla de visibilidad con valor 0 delegada al asistente; se comprueba con la revisión dentro del checklist |
| US-033 | Listo | ninguno propio; prioridad y estimación comunes a todas |
| US-034 | Listo | ninguno propio; prioridad y estimación comunes a todas |
| US-035 | Listo | ninguno propio; prioridad y estimación comunes a todas |
| US-036 | Listo | ninguno propio; prioridad y estimación comunes a todas |
| US-037 | Listo | ninguno propio; prioridad y estimación comunes a todas |
| US-038 | Listo | ninguno propio; prioridad y estimación comunes a todas |
| US-039 | Listo | cómo se evita que el color sea el único canal de información |
| US-040 | Listo | cómo se evita que el color sea el único canal de información |
| US-041 | Listo | cómo se evita que el color sea el único canal de información |
| US-042 | Listo | ninguno propio; prioridad y estimación comunes a todas |
| US-043 | Listo | ninguno propio; prioridad y estimación comunes a todas |
| US-044 | Listo | ninguno propio; prioridad y estimación comunes a todas |
| US-045 | Listo | ninguno propio; prioridad y estimación comunes a todas |
| US-046 | Listo | ninguno propio; prioridad y estimación comunes a todas |
| US-047 | Listo | ninguno propio; prioridad y estimación comunes a todas |
| US-048 | Listo | ninguno propio; prioridad y estimación comunes a todas |
| US-049 | Listo | exenciones a la definición de terminado y alcance de «código modificado» |
| US-050 | Listo | ninguno propio; prioridad y estimación comunes a todas |
| US-051 | Listo | navegadores móviles que cuentan como móvil |
| US-052 | Listo | variante del español por defecto y monedas por idioma |
| US-053 | Listo | contenido del catálogo de sub-estados |
| US-054 | Listo | ninguno propio; prioridad y estimación comunes a todas |
| US-055 | Listo | herramientas de auditoría |
| US-056 | Listo | alcance de «código modificado» (línea o archivo) |
| US-057 | Listo | consecuencia de superar el presupuesto y equipo de referencia de 60 fps |
| US-058 | Listo | compatibilidad debida a terceros y resultado de la verificación del scope @nebula |
| US-059 | Listo | ninguno propio; prioridad y estimación comunes a todas |
| US-060 | Listo | ninguno propio; prioridad y estimación comunes a todas |
| US-061 | Listo | ninguno propio; prioridad y estimación comunes a todas |
| US-062 | Listo | ninguno propio; prioridad y estimación comunes a todas |
| US-063 | Listo | ninguno propio; prioridad y estimación comunes a todas |
| US-064 | Listo | ninguno propio; prioridad y estimación comunes a todas |
| US-065 | Listo | ninguno propio; prioridad y estimación comunes a todas |
| US-066 | Listo | contenido del checklist, que aún no existe |
| US-067 | Listo | contenido del catálogo, que aún no existe |
| US-068 | Listo | compatibilidad debida a terceros |
| US-069 | Listo | ninguno propio; prioridad y estimación comunes a todas |
| US-070 | Listo | variante del español por defecto y monedas |

## Puntos por estado

- Redactados con lo confirmado: Epic, 18 Features, 70 historias.
- Bloqueados: ninguno.
- Omitidos por falta de confirmación: ver la sección anterior.
- Pendientes de aprobación humana: el documento completo.

