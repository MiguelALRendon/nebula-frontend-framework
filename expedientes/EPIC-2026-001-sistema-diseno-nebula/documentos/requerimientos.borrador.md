# Requerimientos Funcionales — Sistema de diseño Nébula: librería de componentes para un generador de interfaces ERP

**ID de iniciativa (Entendimiento):** EPIC-2026-001
**Clasificación:** Complejo

> **Nota de uso:** en iniciativas **Simple**, no se llena este documento — el ticket/US se carga directo en la herramienta operativa. Este documento aplica para **Medio** y **Complejo**, donde además se refleja aquí para trazabilidad de largo plazo y para que el flujo de agentes lo pueda consumir en el futuro.

---

<!-- FORMATO: encabezado del Epic; se escribe fuera de este comentario solo si la clasificación es Complejo.
## Epic (solo Complejo)
-->
## Epic (solo Complejo)

<!-- FORMATO: bloque del Epic y su separador; se escribe fuera de este comentario solo si la clasificación es Complejo.
**EPIC-XXX — [Nombre]**
Descripción de la iniciativa grande que agrupa las features siguientes.

---
-->
**EPIC-001 — Sistema de diseño Nébula: librería de componentes para un generador de interfaces ERP**
Corresponde a la iniciativa EPIC-2026-001. Según Gestión de proyecto (usuario de la sesión), en adelante Gestión de proyecto, los sistemas armados a mano en Vue alcanzaron su tope operativo: agregar un módulo grande tomaría muchísimo tiempo y los componentes no se reutilizan. Por eso se optó por un generador de interfaces del ERP, que vive en otro repositorio y compone pantallas a partir de metadatos. Esta épica es la fase 1: definir los elementos visuales y los componentes reutilizables de Vue que ese generador usará.

La épica entrega en @nebula/ui el inventario aprobado de 138 componentes, todos con prefijo Nebula y nombres en inglés: los 26 existentes actualizados, los 100 de la lista aprobada, 10 de mayor complejidad y 2 de impresión y documento. Entrega también el trabajo común que no es un componente: el checklist obligatorio, el catálogo de sub-estados, los formatos regionales, las guías públicas y la adopción de los nuevos componentes por la demo.

Quedan fuera de la versión 1 la escritura de derecha a izquierda (RTL), el motor del generador, el backend, la autenticación y la lógica de negocio. La épica se da por terminada cuando se cumplen por igual cuatro condiciones: número de componentes entregados, 80 % de cobertura y 60 % de mutación en los 26 existentes, auditoría de accesibilidad WCAG 2.2 AA pasada y presupuesto de rendimiento cumplido. El consumo real por el generador se verifica en otro plan.

---

## Feature (Medio y Complejo)

**FEAT-001 — Entrada y selección**
Controles para capturar y elegir datos en pantallas de ERP: elección única y múltiple, números, importes, texto, fechas y horas, búsqueda con carga diferida y carga de archivos. Agrupa los 22 componentes de la familia, de NebulaRadio a NebulaFileUpload. NebulaCombobox y NebulaFileUpload solo muestran estados y avisan con eventos; la aplicación envía, guarda y persiste los datos. Pertenece a: EPIC-001.

---

**FEAT-002 — Formularios y validación**
Formularios declarativos y las piezas con que se arman: campo, sección, barra de acciones, indicador de autoguardado y campo de solo lectura. Agrupa los 6 componentes de la familia, de NebulaForm a NebulaReadonlyField. NebulaForm sanea datos básicos por defecto y NebulaAutosaveIndicator solo muestra el estado del guardado. Pertenece a: EPIC-001.

---

**FEAT-003 — Datos y listas**
Tablas, paginación, filtros, listas, árboles y reordenamiento para presentar y manipular registros. Agrupa los 14 componentes de la familia, de NebulaTable a NebulaSortableList. Los detalles de tabla, paginación y constructor de consultas están aprobados como decisión visual y quedan sujetos al checklist obligatorio. Pertenece a: EPIC-001.

---

**FEAT-004 — Navegación y estructura**
Pestañas, migas, pasos, menús, encabezados de página y la carcasa de la aplicación. Agrupa los 13 componentes de la familia, de NebulaTabs a NebulaLink; cuatro de ellos nacen de piezas que hoy viven en la demo: NebulaSidebar, NebulaTopbar, NebulaTabStrip y NebulaAppContainer. Pertenece a: EPIC-001.

---

**FEAT-005 — Retroalimentación y estado**
Avisos, mensajes de resultado, diálogos de confirmación, indicadores de estado, contadores y progreso. Agrupa los 12 componentes de la familia, de NebulaAlert a NebulaNotificationCenter. Todo estado de negocio se muestra sobre uno de los cuatro tonos, con icono y texto. Pertenece a: EPIC-001.

---

**FEAT-006 — Superposiciones y flotantes**
Paneles laterales, superficies ancladas, menús de clic derecho, hojas inferiores, ventanas flotantes, vista ampliada de imágenes, guías paso a paso y panel de atajos. Agrupa los 8 componentes de la familia, de NebulaDrawer a NebulaHotkeysHelp. NebulaLightbox queda solo para imágenes. Pertenece a: EPIC-001.

---

**FEAT-007 — Gráficas**
Gráficas de líneas, barras, medidores, embudos, cascadas, mapas de calor, jerarquías y dispersión, más una leyenda interactiva reutilizable. Agrupa los 14 componentes de la familia, de NebulaLineChart a NebulaChartLegend. Las gráficas son totalmente personalizables: aceptan más de cinco colores y más puntos, cada uno con su propio color. Pertenece a: EPIC-001.

---

**FEAT-008 — Indicadores y proceso**
Indicadores clave, líneas de tiempo, etapas de documento, historial de aprobaciones, comparación de valores, flujo de actividad y comentarios. Agrupa los 7 componentes de la familia, de NebulaStat a NebulaCommentThread. La librería no conoce los estados de negocio: el consumidor define etapas, estados y su mapeo a tonos. Pertenece a: EPIC-001.

---

**FEAT-009 — Layout y utilidades**
Separadores, primitivos de disposición, zonas desplazables y representación de atajos de teclado. Agrupa las 4 entradas del inventario que cierran la lista de 100, de NebulaDivider a NebulaKbd. Pertenece a: EPIC-001.

---

**FEAT-010 — Actualización de los 26 componentes existentes**
Llevar los 22 componentes y las 4 gráficas que hoy exporta @nebula/ui a la definición de terminado completa. Agrupa de NebulaProvider a NebulaSparkline según el inventario aprobado; mientras un componente no cumpla los requisitos comunes, está por actualizar. Pertenece a: EPIC-001.

---

**FEAT-011 — Extracción de la carcasa y adopción por la demo**
Convertir en componentes de la librería la carcasa y la tabla que hoy viven en la demo, y hacer que la demo use los nuevos componentes. La demo se queda con sus datos de ejemplo, sus vistas y su estado propio; esas piezas no se convierten en componentes. Pertenece a: EPIC-001.

---

**FEAT-012 — Densidad, objetivo táctil, cifras, estados e iconografía**
Requisitos visuales comunes de todo componente: densidad cómoda y compacta, objetivo táctil mínimo, cifras tabulares, estados sobre cuatro tonos con sub-estados e iconos de Lucide con integración opcional de AnimateIcons. Pertenece a: EPIC-001.

---

**FEAT-013 — Textos traducibles y formatos regionales**
Diccionario inyectable de textos y tres formatos regionales base aplicables a los componentes que tienen diferencias por país. Los formatos regionales no son tres componentes. Pertenece a: EPIC-001.

---

**FEAT-014 — Calidad verificable de cada componente**
Catálogo y regresión visual, auditoría de accesibilidad, umbrales de pruebas y presupuesto de rendimiento: lo que permite dar por terminado un componente. Pertenece a: EPIC-001.

---

**FEAT-015 — Gobierno de diseño: checklist y catálogo de sub-estados**
Reglas con que se acepta un componente y se asignan estados: gobierno por ADR de lo que DESIGN.md no cubre, checklist obligatorio de validación y catálogo de sub-estados. El asistente de la sesión elabora el checklist y el catálogo, y Gestión de proyecto los aprueba. Pertenece a: EPIC-001.

---

**FEAT-016 — Publicación y guías públicas**
Empaquetado y publicación de @nebula/tokens y @nebula/ui en el registro npm público, y guías y manuales para que cualquier usuario arme componentes después de la publicación. Pertenece a: EPIC-001.

---

**FEAT-017 — Componentes de mayor complejidad**
Diez componentes que no están entre los 100: NebulaGanttChart, NebulaResourceScheduler, NebulaOrgChart, NebulaRichTextEditor, NebulaFlowEditor, NebulaVirtualTable, NebulaPivotTable, NebulaWidgetBoard, NebulaCommandPalette y NebulaEditableLineGrid. Se construyen en paralelo con los 100 y pueden ir al final de la lista de trabajo, dentro de la misma lista. Pertenece a: EPIC-001.

---

**FEAT-018 — Impresión y documento**
Dos componentes propios: NebulaPrintView para imprimir y NebulaDocumentViewer para ver documentos. NebulaLightbox no cubre estos casos porque queda solo para imágenes. Pertenece a: EPIC-001.

---

## User Stories

### US-001 — Elección única y grupos de casillas
**Pertenece a:** FEAT-001
**Prioridad:** No proporcionado

> Como desarrollador del generador de interfaces del ERP,
> quiero NebulaRadio, NebulaRadioGroup y NebulaCheckboxGroup como controles de elección,
> para ofrecer elecciones con la apariencia de Nébula sin construir cada control a mano.

<!-- FORMATO: variante técnica de la historia; se escribe fuera de este comentario solo si no hay un usuario o rol identificable (por ejemplo, una integración).
*(Variante técnica, cuando no hay un "usuario" claro — ej. integraciones):*
> El sistema debe [comportamiento esperado], cuando [condición/disparador], para que [resultado de negocio].
-->

**Reglas de negocio aplicables:** Sección 9 del Entendimiento: componente agnóstico del dominio, definición de terminado, densidad cómoda y compacta, textos traducibles y accesibilidad (RN-004, RN-007, RN-010, RN-011, RN-012; DEC-047, DEC-033).
**Dependencias:** US-066 y los requisitos comunes de US-051 a US-057.

#### Criterios de aceptación

- **AC-001.1:** NebulaRadio y NebulaRadioGroup permiten elegir una sola opción entre pocas opciones, y la opción elegida se muestra hundida.
- **AC-001.2:** NebulaCheckboxGroup muestra un grupo de casillas con la acción «seleccionar todos» y con el estado indeterminado.
- **AC-001.3:** Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.

<!-- FORMATO: escenario Dado–Cuando–Entonces; se escribe fuera de este comentario solo si el escenario tiene lógica condicional real.
*(Usar Given/When/Then solo si el escenario tiene lógica condicional real que lo justifique):*
> Dado que [contexto], cuando [acción], entonces [resultado esperado].
-->

**Pruebas relacionadas:** TC-XXX (ver el documento de casos de prueba)

---

### US-002 — Controles deslizantes
**Pertenece a:** FEAT-001
**Prioridad:** No proporcionado

> Como desarrollador del generador de interfaces del ERP,
> quiero NebulaSlider y NebulaRangeSlider como controles de valor y de rango,
> para capturar valores numéricos y rangos con un control reutilizable.

**Reglas de negocio aplicables:** Sección 9 del Entendimiento: componente agnóstico del dominio, definición de terminado, densidad cómoda y compacta, textos traducibles y accesibilidad (RN-004, RN-007, RN-010, RN-011, RN-012).
**Dependencias:** US-066 y los requisitos comunes de US-051 a US-057.

#### Criterios de aceptación

- **AC-002.1:** NebulaSlider permite fijar un valor numérico con riel hundido y perilla elevada, y se maneja con teclado y con marcas.
- **AC-002.2:** NebulaRangeSlider permite fijar un rango con dos perillas, por ejemplo un precio mínimo y uno máximo.
- **AC-002.3:** Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.

**Pruebas relacionadas:** TC-XXX (ver el documento de casos de prueba)

---

### US-003 — Entradas numéricas, de importe y de porcentaje
**Pertenece a:** FEAT-001
**Prioridad:** No proporcionado

> Como desarrollador del generador de interfaces del ERP,
> quiero NebulaNumberInput, NebulaCurrencyInput y NebulaPercentInput como entradas de cifras,
> para capturar cantidades, importes y porcentajes con formato uniforme.

**Reglas de negocio aplicables:** Sección 9 del Entendimiento: componente agnóstico del dominio, definición de terminado, densidad cómoda y compacta, textos traducibles y accesibilidad; además, cifras tabulares y a la derecha (RN-004, RN-007, RN-010, RN-011, RN-012, RN-003).
**Dependencias:** US-066 y los requisitos comunes de US-051 a US-057.

#### Criterios de aceptación

- **AC-003.1:** NebulaNumberInput permite capturar un número con botones circulares + y −, límites, paso y formato tabular.
- **AC-003.2:** NebulaCurrencyInput permite capturar un importe con moneda, separadores y negativos con signo.
- **AC-003.3:** NebulaPercentInput permite capturar un porcentaje acotado, con sufijo y paso configurable.
- **AC-003.4:** Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.

**Pruebas relacionadas:** TC-XXX (ver el documento de casos de prueba)

---

### US-004 — Entradas con máscara y de contraseña
**Pertenece a:** FEAT-001
**Prioridad:** No proporcionado

> Como desarrollador del generador de interfaces del ERP,
> quiero NebulaMaskedInput y NebulaPasswordInput como entradas de texto con formato y de contraseña,
> para capturar texto con formato validado y contraseñas con indicación de su fortaleza.

**Reglas de negocio aplicables:** Sección 9 del Entendimiento: componente agnóstico del dominio, definición de terminado, densidad cómoda y compacta, textos traducibles y accesibilidad (RN-004, RN-007, RN-010, RN-011, RN-012; DEC-038, DEC-056).
**Dependencias:** US-066 y los requisitos comunes de US-051 a US-057; US-070 (los formatos regionales que usa la máscara).

#### Criterios de aceptación

- **AC-004.1:** NebulaMaskedInput permite capturar texto con máscara, por ejemplo teléfono, RFC, CLABE o folios, y valida el formato.
- **AC-004.2:** NebulaMaskedInput usa por defecto el formato regional de México, admite los de Estados Unidos y Canadá y acepta los de otros países desde el archivo de configuración de formatos regionales de US-070.
- **AC-004.3:** NebulaPasswordInput permite mostrar y ocultar la contraseña e indica su fortaleza.
- **AC-004.4:** Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.

**Pruebas relacionadas:** TC-XXX (ver el documento de casos de prueba)

---

### US-005 — Búsqueda y área de texto
**Pertenece a:** FEAT-001
**Prioridad:** No proporcionado

> Como desarrollador del generador de interfaces del ERP,
> quiero NebulaSearchInput y NebulaTextarea como entradas de búsqueda y de texto largo,
> para buscar y capturar texto largo con controles reutilizables.

**Reglas de negocio aplicables:** Sección 9 del Entendimiento: componente agnóstico del dominio, definición de terminado, densidad cómoda y compacta, textos traducibles y accesibilidad (RN-004, RN-007, RN-010, RN-011, RN-012).
**Dependencias:** US-066 y los requisitos comunes de US-051 a US-057.

#### Criterios de aceptación

- **AC-005.1:** NebulaSearchInput espera un retardo antes de buscar, ofrece un botón para limpiar y un atajo de teclado.
- **AC-005.2:** NebulaTextarea muestra un contador, ajusta su altura automáticamente y aplica un límite de texto.
- **AC-005.3:** Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.

**Pruebas relacionadas:** TC-XXX (ver el documento de casos de prueba)

---

### US-006 — Selectores de fecha, hora y periodo
**Pertenece a:** FEAT-001
**Prioridad:** No proporcionado

> Como desarrollador del generador de interfaces del ERP,
> quiero NebulaTimePicker, NebulaDateTimePicker, NebulaDateRangePicker y NebulaMonthPicker,
> para capturar fechas, horas y periodos con el mismo estilo en toda la aplicación.

**Reglas de negocio aplicables:** Sección 9 del Entendimiento: componente agnóstico del dominio, definición de terminado, densidad cómoda y compacta, textos traducibles y accesibilidad (RN-004, RN-007, RN-010, RN-011, RN-012; DEC-014).
**Dependencias:** US-066 y los requisitos comunes de US-051 a US-057.

#### Criterios de aceptación

- **AC-006.1:** NebulaTimePicker permite elegir hora y minutos con listas y con teclado.
- **AC-006.2:** NebulaDateTimePicker permite elegir fecha y hora en una sola superficie de vidrio.
- **AC-006.3:** NebulaDateRangePicker permite elegir un rango de fechas y ofrece atajos como «este mes» y «últimos 30 días».
- **AC-006.4:** NebulaMonthPicker permite elegir mes y año, para periodos fiscales y contables.
- **AC-006.5:** Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.

**Pruebas relacionadas:** TC-XXX (ver el documento de casos de prueba)

---

### US-007 — Campo con búsqueda asíncrona
**Pertenece a:** FEAT-001
**Prioridad:** No proporcionado

> Como desarrollador del generador de interfaces del ERP,
> quiero NebulaCombobox, un campo con búsqueda asíncrona,
> para elegir registros de una lista que la aplicación llena según lo que la persona escribe.

**Reglas de negocio aplicables:** Sección 9 del Entendimiento: componente agnóstico del dominio, definición de terminado, densidad cómoda y compacta, textos traducibles y accesibilidad; además, persistencia a cargo de la aplicación, que envía, guarda y persiste los datos (RN-004, RN-007, RN-010, RN-011, RN-012, DEC-052; DEC-037, DEC-052).
**Dependencias:** US-066 y los requisitos comunes de US-051 a US-057.

#### Criterios de aceptación

- **AC-007.1:** NebulaCombobox permite buscar de forma asíncrona, cargar los resultados de forma diferida y ofrece «crear nuevo».
- **AC-007.2:** La búsqueda asíncrona de NebulaCombobox viene activada por defecto y puede desactivarse.
- **AC-007.3:** NebulaCombobox solo muestra estados y avisa con eventos; la aplicación obtiene los datos.
- **AC-007.4:** Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.

**Pruebas relacionadas:** TC-XXX (ver el documento de casos de prueba)

---

### US-008 — Selección múltiple y etiquetas libres
**Pertenece a:** FEAT-001
**Prioridad:** No proporcionado

> Como desarrollador del generador de interfaces del ERP,
> quiero NebulaMultiSelect y NebulaTagInput como entradas de valores múltiples,
> para elegir varios valores o capturar etiquetas libres con un control reutilizable.

**Reglas de negocio aplicables:** Sección 9 del Entendimiento: componente agnóstico del dominio, definición de terminado, densidad cómoda y compacta, textos traducibles y accesibilidad (RN-004, RN-007, RN-010, RN-011, RN-012).
**Dependencias:** US-066 y los requisitos comunes de US-051 a US-057.

#### Criterios de aceptación

- **AC-008.1:** NebulaMultiSelect permite elegir varios valores, los muestra como etiquetas y ofrece búsqueda interna.
- **AC-008.2:** NebulaTagInput permite escribir etiquetas libres con Enter, acepta el pegado de varias etiquetas y las valida.
- **AC-008.3:** Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.

**Pruebas relacionadas:** TC-XXX (ver el documento de casos de prueba)

---

### US-009 — Selección jerárquica por niveles
**Pertenece a:** FEAT-001
**Prioridad:** No proporcionado

> Como desarrollador del generador de interfaces del ERP,
> quiero NebulaCascader, una selección jerárquica por niveles,
> para elegir un valor dentro de jerarquías como país, estado y ciudad.

**Reglas de negocio aplicables:** Sección 9 del Entendimiento: componente agnóstico del dominio, definición de terminado, densidad cómoda y compacta, textos traducibles y accesibilidad (RN-004, RN-007, RN-010, RN-011, RN-012).
**Dependencias:** US-066 y los requisitos comunes de US-051 a US-057.

#### Criterios de aceptación

- **AC-009.1:** NebulaCascader permite elegir un valor recorriendo niveles, por ejemplo país, estado y ciudad.
- **AC-009.2:** Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.

**Pruebas relacionadas:** TC-XXX (ver el documento de casos de prueba)

---

### US-010 — Valoración y código de verificación
**Pertenece a:** FEAT-001
**Prioridad:** No proporcionado

> Como desarrollador del generador de interfaces del ERP,
> quiero NebulaRating y NebulaOtpInput,
> para capturar valoraciones y códigos de verificación con controles reutilizables.

**Reglas de negocio aplicables:** Sección 9 del Entendimiento: componente agnóstico del dominio, definición de terminado, densidad cómoda y compacta, textos traducibles y accesibilidad (RN-004, RN-007, RN-010, RN-011, RN-012).
**Dependencias:** US-066 y los requisitos comunes de US-051 a US-057.

#### Criterios de aceptación

- **AC-010.1:** NebulaRating permite dar una valoración por estrellas o por niveles, y se maneja con teclado.
- **AC-010.2:** NebulaOtpInput permite capturar un código de verificación por casillas, con avance automático.
- **AC-010.3:** Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.

**Pruebas relacionadas:** TC-XXX (ver el documento de casos de prueba)

---

### US-011 — Carga de archivos
**Pertenece a:** FEAT-001
**Prioridad:** No proporcionado

> Como desarrollador del generador de interfaces del ERP,
> quiero NebulaFileUpload, una zona de carga de archivos,
> para adjuntar archivos en las pantallas con progreso y límites visibles.

**Reglas de negocio aplicables:** Sección 9 del Entendimiento: componente agnóstico del dominio, definición de terminado, densidad cómoda y compacta, textos traducibles y accesibilidad; además, persistencia a cargo de la aplicación, que envía, guarda y persiste los datos (RN-004, RN-007, RN-010, RN-011, RN-012, DEC-052; DEC-037, DEC-052).
**Dependencias:** US-066 y los requisitos comunes de US-051 a US-057.

#### Criterios de aceptación

- **AC-011.1:** NebulaFileUpload ofrece una zona de arrastre, la lista de archivos, el progreso, los tipos permitidos y el tamaño máximo.
- **AC-011.2:** Las funciones por defecto de NebulaFileUpload vienen activadas y pueden desactivarse.
- **AC-011.3:** NebulaFileUpload solo muestra estados y avisa con eventos; la aplicación envía, guarda y persiste los archivos.
- **AC-011.4:** Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.

**Pruebas relacionadas:** TC-XXX (ver el documento de casos de prueba)

---

### US-012 — Formulario declarativo
**Pertenece a:** FEAT-002
**Prioridad:** No proporcionado

> Como desarrollador del generador de interfaces del ERP,
> quiero NebulaForm, un formulario declarativo,
> para generar formularios completos a partir de su configuración, sin armarlos pantalla por pantalla.

**Reglas de negocio aplicables:** Sección 9 del Entendimiento: componente agnóstico del dominio, definición de terminado, densidad cómoda y compacta, textos traducibles y accesibilidad (RN-004, RN-007, RN-010, RN-011, RN-012; DEC-037, DEC-017).
**Dependencias:** US-066 y los requisitos comunes de US-051 a US-057.

#### Criterios de aceptación

- **AC-012.1:** NebulaForm arma un formulario con secciones, columnas y reglas definidas por props.
- **AC-012.2:** NebulaForm sanea datos básicos por defecto y la sanitización puede desactivarse.
- **AC-012.3:** Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.

**Pruebas relacionadas:** TC-XXX (ver el documento de casos de prueba)

---

### US-013 — Campo, sección y campo de solo lectura
**Pertenece a:** FEAT-002
**Prioridad:** No proporcionado

> Como desarrollador del generador de interfaces del ERP,
> quiero NebulaFormField, NebulaFormSection y NebulaReadonlyField,
> para dar a cada campo de una pantalla etiqueta, ayuda y error uniformes.

**Reglas de negocio aplicables:** Sección 9 del Entendimiento: componente agnóstico del dominio, definición de terminado, densidad cómoda y compacta, textos traducibles y accesibilidad (RN-004, RN-007, RN-010, RN-011, RN-012).
**Dependencias:** US-066 y los requisitos comunes de US-051 a US-057.

#### Criterios de aceptación

- **AC-013.1:** NebulaFormField envuelve cualquier control con etiqueta, ayuda, error y marca de obligatorio.
- **AC-013.2:** NebulaFormSection agrupa campos bajo un encabezado en una a tres columnas y no muestra descripción por defecto.
- **AC-013.3:** NebulaReadonlyField muestra un valor de solo lectura con su etiqueta, para detalles y vistas de consulta.
- **AC-013.4:** Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.

**Pruebas relacionadas:** TC-XXX (ver el documento de casos de prueba)

---

### US-014 — Acciones del formulario y autoguardado
**Pertenece a:** FEAT-002
**Prioridad:** No proporcionado

> Como desarrollador del generador de interfaces del ERP,
> quiero NebulaFormActions y NebulaAutosaveIndicator,
> para guardar o cancelar cambios y ver el estado del guardado.

**Reglas de negocio aplicables:** Sección 9 del Entendimiento: componente agnóstico del dominio, definición de terminado, densidad cómoda y compacta, textos traducibles y accesibilidad; además, estados de negocio sobre cuatro tonos y persistencia a cargo de la aplicación (RN-004, RN-007, RN-010, RN-011, RN-012, RN-002, DEC-052; DEC-037, DEC-052).
**Dependencias:** US-066 y los requisitos comunes de US-051 a US-057.

#### Criterios de aceptación

- **AC-014.1:** NebulaFormActions muestra una barra fija con Guardar, Cancelar y un aviso de cambios sin guardar.
- **AC-014.2:** NebulaAutosaveIndicator muestra los estados «guardando», «guardado» y «error», con icono y texto.
- **AC-014.3:** NebulaAutosaveIndicator solo muestra el estado y avisa con eventos; la aplicación guarda y persiste.
- **AC-014.4:** Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.

**Pruebas relacionadas:** TC-XXX (ver el documento de casos de prueba)

---

### US-015 — Tabla genérica
**Pertenece a:** FEAT-003
**Prioridad:** No proporcionado

> Como desarrollador del generador de interfaces del ERP,
> quiero NebulaTable, una tabla genérica,
> para mostrar registros en filas y columnas sin armar una tabla en cada pantalla.

**Reglas de negocio aplicables:** Sección 9 del Entendimiento: componente agnóstico del dominio, definición de terminado, densidad cómoda y compacta, textos traducibles y accesibilidad; además, cifras tabulares y a la derecha (RN-004, RN-007, RN-010, RN-011, RN-012, RN-003; DEC-044, DEC-035, DEC-039).
**Dependencias:** US-066 y los requisitos comunes de US-051 a US-057; la tabla que hoy vive en la demo y que esta historia convierte en componente.

#### Criterios de aceptación

- **AC-015.1:** NebulaTable ofrece orden, selección múltiple, acciones por fila, encabezados, cabecera fija, totales y filas expandibles.
- **AC-015.2:** En móvil, NebulaTable se presenta como vista de tarjetas.
- **AC-015.3:** NebulaTable muestra los importes y las cantidades con cifras tabulares alineadas a la derecha.
- **AC-015.4:** Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.

**Pruebas relacionadas:** TC-XXX (ver el documento de casos de prueba)

---

### US-016 — Paginación y barra de herramientas de tabla
**Pertenece a:** FEAT-003
**Prioridad:** No proporcionado

> Como desarrollador del generador de interfaces del ERP,
> quiero NebulaPagination y NebulaTableToolbar,
> para paginar y filtrar los registros de una tabla.

**Reglas de negocio aplicables:** Sección 9 del Entendimiento: componente agnóstico del dominio, definición de terminado, densidad cómoda y compacta, textos traducibles y accesibilidad (RN-004, RN-007, RN-010, RN-011, RN-012; DEC-044, DEC-045).
**Dependencias:** US-066 y los requisitos comunes de US-051 a US-057.

#### Criterios de aceptación

- **AC-016.1:** NebulaPagination ofrece páginas, tamaño de página y salto directo, y la paginación simple ofrece 5, 8 o 12 filas por página.
- **AC-016.2:** La regla de visibilidad de NebulaPagination cuando hay menos filas que el tamaño de página mínimo (5) la fija el asistente de la sesión. La fija con el criterio de buenas prácticas de código y accesibilidad, y Gestión de proyecto la revisa dentro del checklist obligatorio.
- **AC-016.3:** NebulaTableToolbar ofrece búsqueda, filtros rápidos, acciones masivas y selector de densidad.
- **AC-016.4:** Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.

**Pruebas relacionadas:** TC-XXX (ver el documento de casos de prueba)

---

### US-017 — Selector de columnas y chips de filtro
**Pertenece a:** FEAT-003
**Prioridad:** No proporcionado

> Como desarrollador del generador de interfaces del ERP,
> quiero NebulaColumnChooser y NebulaFilterChips,
> para dejar que la persona elija qué columnas ve y qué filtros están activos.

**Reglas de negocio aplicables:** Sección 9 del Entendimiento: componente agnóstico del dominio, definición de terminado, densidad cómoda y compacta, textos traducibles y accesibilidad; además, persistencia a cargo de la aplicación, que envía, guarda y persiste los datos (RN-004, RN-007, RN-010, RN-011, RN-012, DEC-052; DEC-037, DEC-052).
**Dependencias:** US-066 y los requisitos comunes de US-051 a US-057.

#### Criterios de aceptación

- **AC-017.1:** NebulaColumnChooser permite mostrar, ocultar y reordenar columnas.
- **AC-017.2:** NebulaColumnChooser avisa con eventos la elección de columnas y la aplicación la persiste.
- **AC-017.3:** NebulaFilterChips muestra los filtros activos como etiquetas que se pueden quitar.
- **AC-017.4:** Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.

**Pruebas relacionadas:** TC-XXX (ver el documento de casos de prueba)

---

### US-018 — Constructor de consultas
**Pertenece a:** FEAT-003
**Prioridad:** No proporcionado

> Como desarrollador del generador de interfaces del ERP,
> quiero NebulaQueryBuilder, un constructor visual de consultas,
> para armar consultas con condiciones combinadas sin escribirlas a mano.

**Reglas de negocio aplicables:** Sección 9 del Entendimiento: componente agnóstico del dominio, definición de terminado, densidad cómoda y compacta, textos traducibles y accesibilidad (RN-004, RN-007, RN-010, RN-011, RN-012; DEC-044, DEC-039).
**Dependencias:** US-066 y los requisitos comunes de US-051 a US-057.

#### Criterios de aceptación

- **AC-018.1:** NebulaQueryBuilder permite armar consultas con grupos Y/O anidados.
- **AC-018.2:** En móvil, lo que no cabe en NebulaQueryBuilder se muestra a pantalla completa o, en contenedores pequeños, en una ventana emergente.
- **AC-018.3:** Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.

**Pruebas relacionadas:** TC-XXX (ver el documento de casos de prueba)

---

### US-019 — Listas y lista de descripción
**Pertenece a:** FEAT-003
**Prioridad:** No proporcionado

> Como desarrollador del generador de interfaces del ERP,
> quiero NebulaList, NebulaListItem y NebulaDescriptionList,
> para mostrar registros y detalles como listas.

**Reglas de negocio aplicables:** Sección 9 del Entendimiento: componente agnóstico del dominio, definición de terminado, densidad cómoda y compacta, textos traducibles y accesibilidad (RN-004, RN-007, RN-010, RN-011, RN-012).
**Dependencias:** US-066 y los requisitos comunes de US-051 a US-057.

#### Criterios de aceptación

- **AC-019.1:** NebulaList muestra filas con selección, divisores discretos y estados.
- **AC-019.2:** NebulaListItem muestra una fila con avatar, título, subtítulo, meta y acciones.
- **AC-019.3:** NebulaDescriptionList muestra pares de etiqueta y valor en una a tres columnas.
- **AC-019.4:** Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.

**Pruebas relacionadas:** TC-XXX (ver el documento de casos de prueba)

---

### US-020 — Árbol expandible
**Pertenece a:** FEAT-003
**Prioridad:** No proporcionado

> Como desarrollador del generador de interfaces del ERP,
> quiero NebulaTree, un árbol expandible,
> para navegar jerarquías como un plan de cuentas.

**Reglas de negocio aplicables:** Sección 9 del Entendimiento: componente agnóstico del dominio, definición de terminado, densidad cómoda y compacta, textos traducibles y accesibilidad (RN-004, RN-007, RN-010, RN-011, RN-012).
**Dependencias:** US-066 y los requisitos comunes de US-051 a US-057.

#### Criterios de aceptación

- **AC-020.1:** NebulaTree muestra un árbol expandible con selección, carga diferida y manejo por teclado, por ejemplo para un plan de cuentas.
- **AC-020.2:** Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.

**Pruebas relacionadas:** TC-XXX (ver el documento de casos de prueba)

---

### US-021 — Selección en árbol y transferencia
**Pertenece a:** FEAT-003
**Prioridad:** No proporcionado

> Como desarrollador del generador de interfaces del ERP,
> quiero NebulaTreeSelect y NebulaTransfer,
> para elegir un nodo de un árbol y asignar elementos entre dos listas.

**Reglas de negocio aplicables:** Sección 9 del Entendimiento: componente agnóstico del dominio, definición de terminado, densidad cómoda y compacta, textos traducibles y accesibilidad (RN-004, RN-007, RN-010, RN-011, RN-012).
**Dependencias:** US-066 y los requisitos comunes de US-051 a US-057; US-020 (el árbol que abre NebulaTreeSelect).

#### Criterios de aceptación

- **AC-021.1:** NebulaTreeSelect es un campo que abre un árbol para elegir un nodo.
- **AC-021.2:** NebulaTransfer muestra dos listas y permite mover elementos entre «disponibles» y «asignados».
- **AC-021.3:** Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.

**Pruebas relacionadas:** TC-XXX (ver el documento de casos de prueba)

---

### US-022 — Estado vacío y lista reordenable
**Pertenece a:** FEAT-003
**Prioridad:** No proporcionado

> Como desarrollador del generador de interfaces del ERP,
> quiero NebulaEmptyState y NebulaSortableList,
> para dar un mensaje claro a las listas vacías y permitir reordenar elementos.

**Reglas de negocio aplicables:** Sección 9 del Entendimiento: componente agnóstico del dominio, definición de terminado, densidad cómoda y compacta, textos traducibles y accesibilidad (RN-004, RN-007, RN-010, RN-011, RN-012; DEC-039).
**Dependencias:** US-066 y los requisitos comunes de US-051 a US-057.

#### Criterios de aceptación

- **AC-022.1:** NebulaEmptyState muestra una ilustración SVG animada, un mensaje y una acción para las listas vacías.
- **AC-022.2:** NebulaSortableList permite reordenar elementos con arrastre y ofrece una alternativa por teclado.
- **AC-022.3:** En móvil, lo que no cabe en NebulaSortableList se muestra a pantalla completa o, en contenedores pequeños, en una ventana emergente.
- **AC-022.4:** Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.

**Pruebas relacionadas:** TC-XXX (ver el documento de casos de prueba)

---

### US-023 — Pestañas internas, migas, pasos y acordeón
**Pertenece a:** FEAT-004
**Prioridad:** No proporcionado

> Como desarrollador del generador de interfaces del ERP,
> quiero NebulaTabs, NebulaBreadcrumb, NebulaSteps y NebulaAccordion,
> para organizar el contenido de una pantalla en pestañas, rutas, pasos y secciones plegables.

**Reglas de negocio aplicables:** Sección 9 del Entendimiento: componente agnóstico del dominio, definición de terminado, densidad cómoda y compacta, textos traducibles y accesibilidad (RN-004, RN-007, RN-010, RN-011, RN-012).
**Dependencias:** US-066 y los requisitos comunes de US-051 a US-057.

#### Criterios de aceptación

- **AC-023.1:** NebulaTabs muestra pestañas internas con indicador líquido y paneles.
- **AC-023.2:** NebulaBreadcrumb muestra la ruta de navegación y se colapsa en móvil.
- **AC-023.3:** NebulaSteps muestra un asistente por pasos con los estados completado, actual y con error.
- **AC-023.4:** NebulaAccordion muestra secciones plegables con apertura elástica.
- **AC-023.5:** Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.

**Pruebas relacionadas:** TC-XXX (ver el documento de casos de prueba)

---

### US-024 — Barra lateral
**Pertenece a:** FEAT-004
**Prioridad:** No proporcionado

> Como desarrollador del generador de interfaces del ERP,
> quiero NebulaSidebar, una barra lateral de navegación,
> para navegar por los módulos de la aplicación desde una barra lateral reutilizable.

**Reglas de negocio aplicables:** Sección 9 del Entendimiento: componente agnóstico del dominio, definición de terminado, densidad cómoda y compacta, textos traducibles y accesibilidad (RN-004, RN-007, RN-010, RN-011, RN-012).
**Dependencias:** US-066 y los requisitos comunes de US-051 a US-057; AppSidebar y NavNode, piezas que hoy viven en la demo y que esta historia convierte en componente.

#### Criterios de aceptación

- **AC-024.1:** NebulaSidebar ofrece búsqueda, grupos y hasta tres niveles.
- **AC-024.2:** Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.

**Pruebas relacionadas:** TC-XXX (ver el documento de casos de prueba)

---

### US-025 — Barra superior
**Pertenece a:** FEAT-004
**Prioridad:** No proporcionado

> Como desarrollador del generador de interfaces del ERP,
> quiero NebulaTopbar, una barra superior,
> para mostrar la ubicación y las acciones de una pantalla en su parte superior.

**Reglas de negocio aplicables:** Sección 9 del Entendimiento: componente agnóstico del dominio, definición de terminado, densidad cómoda y compacta, textos traducibles y accesibilidad (RN-004, RN-007, RN-010, RN-011, RN-012).
**Dependencias:** US-066 y los requisitos comunes de US-051 a US-057; AppTopbar, pieza que hoy vive en la demo y que esta historia convierte en componente.

#### Criterios de aceptación

- **AC-025.1:** NebulaTopbar ofrece migas, búsqueda contextual y acciones.
- **AC-025.2:** Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.

**Pruebas relacionadas:** TC-XXX (ver el documento de casos de prueba)

---

### US-026 — Pestañas de trabajo
**Pertenece a:** FEAT-004
**Prioridad:** No proporcionado

> Como desarrollador del generador de interfaces del ERP,
> quiero NebulaTabStrip, unas pestañas de trabajo,
> para mantener abiertas varias vistas de trabajo y ligarlas a su lista madre.

**Reglas de negocio aplicables:** Sección 9 del Entendimiento: componente agnóstico del dominio, definición de terminado, densidad cómoda y compacta, textos traducibles y accesibilidad (RN-004, RN-007, RN-010, RN-011, RN-012).
**Dependencias:** US-066 y los requisitos comunes de US-051 a US-057; TabStrip, pieza que hoy vive en la demo y que esta historia convierte en componente.

#### Criterios de aceptación

- **AC-026.1:** NebulaTabStrip muestra pestañas de trabajo con grupos ligados a su lista madre.
- **AC-026.2:** Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.

**Pruebas relacionadas:** TC-XXX (ver el documento de casos de prueba)

---

### US-027 — Contenedor de aplicación
**Pertenece a:** FEAT-004
**Prioridad:** No proporcionado

> Como desarrollador del generador de interfaces del ERP,
> quiero NebulaAppContainer, antes llamado NWorkspace, como contenedor de aplicación,
> para armar la carcasa de la aplicación con solo juntar componentes de Vue.

**Reglas de negocio aplicables:** Sección 9 del Entendimiento: componente agnóstico del dominio, definición de terminado, densidad cómoda y compacta, textos traducibles y accesibilidad (RN-004, RN-007, RN-010, RN-011, RN-012; DEC-034, DEC-048).
**Dependencias:** US-066 y los requisitos comunes de US-051 a US-057; US-024 (la barra lateral que une el contenedor); US-025 (la barra superior que une el contenedor); US-026 (las pestañas que une el contenedor); la carcasa que hoy vive en la demo y que esta historia convierte en componente.

#### Criterios de aceptación

- **AC-027.1:** NebulaAppContainer une la barra lateral, la barra superior y las pestañas.
- **AC-027.2:** NebulaAppContainer ofrece espacios propios para el título y para el contenedor de módulos, donde se muestran las listas, los dashboards y el resto de la aplicación.
- **AC-027.3:** NebulaAppContainer viene preconfigurado: al juntar NebulaSidebar, NebulaTopbar y NebulaTabStrip dentro del contenedor, quedan conectados sin configuración adicional.
- **AC-027.4:** NebulaAppContainer tiene versión móvil.
- **AC-027.5:** Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.

**Pruebas relacionadas:** TC-XXX (ver el documento de casos de prueba)

---

### US-028 — Menú desplegable, botón dividido y enlace
**Pertenece a:** FEAT-004
**Prioridad:** No proporcionado

> Como desarrollador del generador de interfaces del ERP,
> quiero NebulaDropdown, NebulaSplitButton y NebulaLink,
> para ofrecer menús, acciones alternativas y enlaces con el estilo del sistema.

**Reglas de negocio aplicables:** Sección 9 del Entendimiento: componente agnóstico del dominio, definición de terminado, densidad cómoda y compacta, textos traducibles y accesibilidad (RN-004, RN-007, RN-010, RN-011, RN-012).
**Dependencias:** US-066 y los requisitos comunes de US-051 a US-057.

#### Criterios de aceptación

- **AC-028.1:** NebulaDropdown muestra un botón que abre un menú de vidrio anclado.
- **AC-028.2:** NebulaSplitButton muestra una acción principal y un menú de alternativas.
- **AC-028.3:** NebulaLink muestra un enlace con el estilo del sistema, foco visible e indicador de enlace externo.
- **AC-028.4:** Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.

**Pruebas relacionadas:** TC-XXX (ver el documento de casos de prueba)

---

### US-029 — Encabezado de página y navegación por anclas
**Pertenece a:** FEAT-004
**Prioridad:** No proporcionado

> Como desarrollador del generador de interfaces del ERP,
> quiero NebulaPageHeader y NebulaAnchorNav,
> para dar contexto a una pantalla y moverse entre las secciones de una página larga.

**Reglas de negocio aplicables:** Sección 9 del Entendimiento: componente agnóstico del dominio, definición de terminado, densidad cómoda y compacta, textos traducibles y accesibilidad (RN-004, RN-007, RN-010, RN-011, RN-012).
**Dependencias:** US-066 y los requisitos comunes de US-051 a US-057.

#### Criterios de aceptación

- **AC-029.1:** NebulaPageHeader muestra el título, el estado, las acciones y las migas de una pantalla.
- **AC-029.2:** NebulaAnchorNav muestra un índice lateral que sigue las secciones de una página larga.
- **AC-029.3:** Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.

**Pruebas relacionadas:** TC-XXX (ver el documento de casos de prueba)

---

### US-030 — Alerta, banner y resultado
**Pertenece a:** FEAT-005
**Prioridad:** No proporcionado

> Como desarrollador del generador de interfaces del ERP,
> quiero NebulaAlert, NebulaBanner y NebulaResult,
> para avisar a la persona del resultado de una operación.

**Reglas de negocio aplicables:** Sección 9 del Entendimiento: componente agnóstico del dominio, definición de terminado, densidad cómoda y compacta, textos traducibles y accesibilidad; además, estados de negocio sobre cuatro tonos (RN-004, RN-007, RN-010, RN-011, RN-012, RN-002).
**Dependencias:** US-066 y los requisitos comunes de US-051 a US-057.

#### Criterios de aceptación

- **AC-030.1:** NebulaAlert muestra un mensaje en línea con tono, icono, texto y acción; el tono es uno de los cuatro: éxito, información, advertencia o error.
- **AC-030.2:** NebulaBanner muestra un aviso global fijo en la parte superior que la persona puede descartar.
- **AC-030.3:** NebulaResult muestra pantallas de resultado para éxito, 403, 404, 500 y sin conexión.
- **AC-030.4:** Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.

**Pruebas relacionadas:** TC-XXX (ver el documento de casos de prueba)

---

### US-031 — Confirmación y petición de dato
**Pertenece a:** FEAT-005
**Prioridad:** No proporcionado

> Como desarrollador del generador de interfaces del ERP,
> quiero NebulaConfirm y NebulaPrompt,
> para confirmar una acción o pedir un dato antes de continuar.

**Reglas de negocio aplicables:** Sección 9 del Entendimiento: componente agnóstico del dominio, definición de terminado, densidad cómoda y compacta, textos traducibles y accesibilidad (RN-004, RN-007, RN-010, RN-011, RN-012).
**Dependencias:** US-066 y los requisitos comunes de US-051 a US-057.

#### Criterios de aceptación

- **AC-031.1:** NebulaConfirm muestra un diálogo de confirmación como servicio, con promesa.
- **AC-031.2:** NebulaPrompt muestra un diálogo que pide un dato antes de continuar.
- **AC-031.3:** Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.

**Pruebas relacionadas:** TC-XXX (ver el documento de casos de prueba)

---

### US-032 — Indicadores de estado, contador, etiqueta y chip
**Pertenece a:** FEAT-005
**Prioridad:** No proporcionado

> Como desarrollador del generador de interfaces del ERP,
> quiero NebulaStatusDot, NebulaCounterBadge, NebulaTag y NebulaChip,
> para indicar estados y contadores con icono y texto, y no solo con color.

**Reglas de negocio aplicables:** Sección 9 del Entendimiento: componente agnóstico del dominio, definición de terminado, densidad cómoda y compacta, textos traducibles y accesibilidad; además, estados de negocio sobre cuatro tonos (RN-004, RN-007, RN-010, RN-011, RN-012, RN-002; DEC-045, DEC-054).
**Dependencias:** US-066 y los requisitos comunes de US-051 a US-057.

#### Criterios de aceptación

- **AC-032.1:** NebulaStatusDot muestra un punto de estado con texto, por ejemplo en línea, ocupado o desconectado.
- **AC-032.2:** NebulaCounterBadge muestra un contador sobre un icono; con un valor mayor que 99 muestra «99+».
- **AC-032.3:** La regla de visibilidad de NebulaCounterBadge, por ejemplo con valor 0, la fija el asistente de la sesión. La fija con el criterio de buenas prácticas de código y accesibilidad, y Gestión de proyecto la revisa dentro del checklist obligatorio.
- **AC-032.4:** NebulaTag muestra una etiqueta de categoría sobre los cuatro tonos y NebulaChip muestra una etiqueta seleccionable o removible.
- **AC-032.5:** NebulaStatusDot, NebulaTag y NebulaChip muestran el estado como sub-estado sobre uno de los cuatro tonos, con icono y texto, y no solo con color.
- **AC-032.6:** Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.

> Dado que el valor de NebulaCounterBadge es mayor que 99, cuando el contador se muestra sobre el icono, entonces el contador muestra «99+».

**Pruebas relacionadas:** TC-XXX (ver el documento de casos de prueba)

---

### US-033 — Esqueletos prearmados y progreso circular
**Pertenece a:** FEAT-005
**Prioridad:** No proporcionado

> Como desarrollador del generador de interfaces del ERP,
> quiero NebulaSkeletonGroup y NebulaProgressRing,
> para mostrar la carga y el avance mientras llega la información.

**Reglas de negocio aplicables:** Sección 9 del Entendimiento: componente agnóstico del dominio, definición de terminado, densidad cómoda y compacta, textos traducibles y accesibilidad (RN-004, RN-007, RN-010, RN-011, RN-012).
**Dependencias:** US-066 y los requisitos comunes de US-051 a US-057.

#### Criterios de aceptación

- **AC-033.1:** NebulaSkeletonGroup muestra esqueletos prearmados para lista, tarjeta, tabla y formulario.
- **AC-033.2:** NebulaProgressRing muestra un progreso circular con el valor al centro.
- **AC-033.3:** Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.

**Pruebas relacionadas:** TC-XXX (ver el documento de casos de prueba)

---

### US-034 — Centro de notificaciones
**Pertenece a:** FEAT-005
**Prioridad:** No proporcionado

> Como desarrollador del generador de interfaces del ERP,
> quiero NebulaNotificationCenter, una bandeja de notificaciones,
> para consultar los avisos recibidos y distinguir los leídos de los no leídos.

**Reglas de negocio aplicables:** Sección 9 del Entendimiento: componente agnóstico del dominio, definición de terminado, densidad cómoda y compacta, textos traducibles y accesibilidad; además, estados de negocio sobre cuatro tonos (RN-004, RN-007, RN-010, RN-011, RN-012, RN-002).
**Dependencias:** US-066 y los requisitos comunes de US-051 a US-057.

#### Criterios de aceptación

- **AC-034.1:** NebulaNotificationCenter muestra una bandeja de notificaciones y distingue las leídas de las no leídas.
- **AC-034.2:** Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.

**Pruebas relacionadas:** TC-XXX (ver el documento de casos de prueba)

---

### US-035 — Panel lateral, superficie anclada y menú contextual
**Pertenece a:** FEAT-006
**Prioridad:** No proporcionado

> Como desarrollador del generador de interfaces del ERP,
> quiero NebulaDrawer, NebulaPopover y NebulaContextMenu,
> para mostrar detalle rápido o contenido anclado sin salir de la pantalla.

**Reglas de negocio aplicables:** Sección 9 del Entendimiento: componente agnóstico del dominio, definición de terminado, densidad cómoda y compacta, textos traducibles y accesibilidad (RN-004, RN-007, RN-010, RN-011, RN-012).
**Dependencias:** US-066 y los requisitos comunes de US-051 a US-057.

#### Criterios de aceptación

- **AC-035.1:** NebulaDrawer muestra un panel lateral de vidrio para detalle rápido, a la izquierda o a la derecha.
- **AC-035.2:** NebulaPopover muestra una superficie flotante anclada con contenido libre.
- **AC-035.3:** NebulaContextMenu es un envoltorio declarativo de clic derecho, la versión como componente de la directiva v-ctx.
- **AC-035.4:** Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.

**Pruebas relacionadas:** TC-XXX (ver el documento de casos de prueba)

---

### US-036 — Hoja inferior, vista ampliada y ayuda de atajos
**Pertenece a:** FEAT-006
**Prioridad:** No proporcionado

> Como desarrollador del generador de interfaces del ERP,
> quiero NebulaBottomSheet, NebulaLightbox y NebulaHotkeysHelp,
> para ofrecer opciones táctiles en móvil, ver imágenes ampliadas y consultar los atajos de teclado.

**Reglas de negocio aplicables:** Sección 9 del Entendimiento: componente agnóstico del dominio, definición de terminado, densidad cómoda y compacta, textos traducibles y accesibilidad (RN-004, RN-007, RN-010, RN-011, RN-012; DEC-040, DEC-053).
**Dependencias:** US-066 y los requisitos comunes de US-051 a US-057.

#### Criterios de aceptación

- **AC-036.1:** NebulaBottomSheet muestra una hoja inferior táctil para móvil que se cierra arrastrándola.
- **AC-036.2:** NebulaLightbox muestra una vista ampliada de imágenes, con navegación.
- **AC-036.3:** NebulaLightbox admite solo imágenes; la impresión y el documento los cubren NebulaPrintView y NebulaDocumentViewer.
- **AC-036.4:** NebulaHotkeysHelp muestra un panel con los atajos de teclado disponibles.
- **AC-036.5:** Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.

**Pruebas relacionadas:** TC-XXX (ver el documento de casos de prueba)

---

### US-037 — Administrador de ventanas
**Pertenece a:** FEAT-006
**Prioridad:** No proporcionado

> Como desarrollador del generador de interfaces del ERP,
> quiero NebulaWindowManager, un administrador de ventanas flotantes,
> para trabajar con varias ventanas a la vez dentro de una pantalla.

**Reglas de negocio aplicables:** Sección 9 del Entendimiento: componente agnóstico del dominio, definición de terminado, densidad cómoda y compacta, textos traducibles y accesibilidad (RN-004, RN-007, RN-010, RN-011, RN-012; DEC-039).
**Dependencias:** US-066 y los requisitos comunes de US-051 a US-057.

#### Criterios de aceptación

- **AC-037.1:** NebulaWindowManager muestra varias ventanas flotantes con foco, arrastre y redimensionado.
- **AC-037.2:** En móvil, lo que no cabe en NebulaWindowManager se muestra a pantalla completa o, en contenedores pequeños, en una ventana emergente.
- **AC-037.3:** Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.

**Pruebas relacionadas:** TC-XXX (ver el documento de casos de prueba)

---

### US-038 — Recorrido guiado
**Pertenece a:** FEAT-006
**Prioridad:** No proporcionado

> Como desarrollador del generador de interfaces del ERP,
> quiero NebulaTour, una guía paso a paso,
> para guiar a la persona por la pantalla resaltando cada elemento.

**Reglas de negocio aplicables:** Sección 9 del Entendimiento: componente agnóstico del dominio, definición de terminado, densidad cómoda y compacta, textos traducibles y accesibilidad (RN-004, RN-007, RN-010, RN-011, RN-012; DEC-039).
**Dependencias:** US-066 y los requisitos comunes de US-051 a US-057.

#### Criterios de aceptación

- **AC-038.1:** NebulaTour muestra una guía paso a paso que resalta elementos de la pantalla.
- **AC-038.2:** En móvil, lo que no cabe en NebulaTour se muestra a pantalla completa o, en contenedores pequeños, en una ventana emergente.
- **AC-038.3:** Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.

**Pruebas relacionadas:** TC-XXX (ver el documento de casos de prueba)

---

### US-039 — Gráficas de líneas y de barras
**Pertenece a:** FEAT-007
**Prioridad:** No proporcionado

> Como desarrollador del generador de interfaces del ERP,
> quiero NebulaLineChart, NebulaStackedBarChart, NebulaHorizontalBarChart y NebulaComboChart,
> para presentar series y comparaciones como gráficas de líneas y de barras.

**Reglas de negocio aplicables:** Sección 9 del Entendimiento: componente agnóstico del dominio, definición de terminado, densidad cómoda y compacta, textos traducibles y accesibilidad; además, cifras tabulares y a la derecha (RN-004, RN-007, RN-010, RN-011, RN-012, RN-003; DEC-041).
**Dependencias:** US-066 y los requisitos comunes de US-051 a US-057.

#### Criterios de aceptación

- **AC-039.1:** NebulaLineChart muestra líneas de varias series y varios ejes, con cursor y tooltip.
- **AC-039.2:** NebulaStackedBarChart muestra barras apiladas, en valores absolutos o al 100 %.
- **AC-039.3:** NebulaHorizontalBarChart muestra barras horizontales para rankings.
- **AC-039.4:** NebulaComboChart muestra barras más una línea con eje secundario.
- **AC-039.5:** Cada gráfica de esta historia acepta más de cinco colores y más puntos, cada uno con su propio color.
- **AC-039.6:** Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.

**Pruebas relacionadas:** TC-XXX (ver el documento de casos de prueba)

---

### US-040 — Gráficas de medidor, embudo, cascada y bala
**Pertenece a:** FEAT-007
**Prioridad:** No proporcionado

> Como desarrollador del generador de interfaces del ERP,
> quiero NebulaGaugeChart, NebulaFunnelChart, NebulaWaterfallChart y NebulaBulletChart,
> para presentar metas, etapas y variaciones como gráficas.

**Reglas de negocio aplicables:** Sección 9 del Entendimiento: componente agnóstico del dominio, definición de terminado, densidad cómoda y compacta, textos traducibles y accesibilidad; además, cifras tabulares y a la derecha (RN-004, RN-007, RN-010, RN-011, RN-012, RN-003; DEC-041).
**Dependencias:** US-066 y los requisitos comunes de US-051 a US-057.

#### Criterios de aceptación

- **AC-040.1:** NebulaGaugeChart muestra un medidor con umbrales y valor objetivo.
- **AC-040.2:** NebulaFunnelChart muestra un embudo de conversión por etapas.
- **AC-040.3:** NebulaWaterfallChart muestra una cascada de aumentos y disminuciones, típica en finanzas.
- **AC-040.4:** NebulaBulletChart muestra un indicador compacto contra una meta y rangos.
- **AC-040.5:** Cada gráfica de esta historia acepta más de cinco colores y más puntos, cada uno con su propio color.
- **AC-040.6:** Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.

**Pruebas relacionadas:** TC-XXX (ver el documento de casos de prueba)

---

### US-041 — Gráficas de calor, jerarquía, radar y dispersión
**Pertenece a:** FEAT-007
**Prioridad:** No proporcionado

> Como desarrollador del generador de interfaces del ERP,
> quiero NebulaHeatmapChart, NebulaTreemapChart, NebulaRadarChart, NebulaScatterChart y NebulaCalendarHeatmap,
> para presentar distribuciones, jerarquías y comparaciones multivariables como gráficas.

**Reglas de negocio aplicables:** Sección 9 del Entendimiento: componente agnóstico del dominio, definición de terminado, densidad cómoda y compacta, textos traducibles y accesibilidad; además, cifras tabulares y a la derecha (RN-004, RN-007, RN-010, RN-011, RN-012, RN-003; DEC-041).
**Dependencias:** US-066 y los requisitos comunes de US-051 a US-057.

#### Criterios de aceptación

- **AC-041.1:** NebulaHeatmapChart muestra un mapa de calor sobre dos categorías.
- **AC-041.2:** NebulaTreemapChart muestra rectángulos proporcionales jerárquicos.
- **AC-041.3:** NebulaRadarChart muestra una comparación multivariable en polígono.
- **AC-041.4:** NebulaScatterChart muestra una dispersión con tamaño y color por punto.
- **AC-041.5:** NebulaCalendarHeatmap muestra la actividad diaria en una cuadrícula anual.
- **AC-041.6:** Cada gráfica de esta historia acepta más de cinco colores y más puntos, cada uno con su propio color.
- **AC-041.7:** Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.

**Pruebas relacionadas:** TC-XXX (ver el documento de casos de prueba)

---

### US-042 — Leyenda interactiva de gráficas
**Pertenece a:** FEAT-007
**Prioridad:** No proporcionado

> Como desarrollador del generador de interfaces del ERP,
> quiero NebulaChartLegend, una leyenda interactiva reutilizable,
> para decidir qué series de una gráfica se muestran.

**Reglas de negocio aplicables:** Sección 9 del Entendimiento: componente agnóstico del dominio, definición de terminado, densidad cómoda y compacta, textos traducibles y accesibilidad (RN-004, RN-007, RN-010, RN-011, RN-012).
**Dependencias:** US-066 y los requisitos comunes de US-051 a US-057.

#### Criterios de aceptación

- **AC-042.1:** NebulaChartLegend activa y desactiva series con teclado y con ratón.
- **AC-042.2:** Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.

**Pruebas relacionadas:** TC-XXX (ver el documento de casos de prueba)

---

### US-043 — Indicador clave y línea de tiempo
**Pertenece a:** FEAT-008
**Prioridad:** No proporcionado

> Como desarrollador del generador de interfaces del ERP,
> quiero NebulaStat y NebulaTimeline,
> para mostrar indicadores clave y la secuencia de eventos de un registro.

**Reglas de negocio aplicables:** Sección 9 del Entendimiento: componente agnóstico del dominio, definición de terminado, densidad cómoda y compacta, textos traducibles y accesibilidad; además, cifras tabulares y a la derecha (RN-004, RN-007, RN-010, RN-011, RN-012, RN-003).
**Dependencias:** US-066 y los requisitos comunes de US-051 a US-057.

#### Criterios de aceptación

- **AC-043.1:** NebulaStat muestra un indicador clave con valor, tendencia, comparación y sparkline, con cifras tabulares.
- **AC-043.2:** NebulaTimeline muestra una línea de tiempo vertical con nodos por tipo.
- **AC-043.3:** Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.

**Pruebas relacionadas:** TC-XXX (ver el documento de casos de prueba)

---

### US-044 — Etapas de documento e historial de aprobaciones
**Pertenece a:** FEAT-008
**Prioridad:** No proporcionado

> Como desarrollador del generador de interfaces del ERP,
> quiero NebulaStatusPipeline y NebulaApprovalTrail,
> para seguir las etapas de un documento y su historial de aprobaciones.

**Reglas de negocio aplicables:** Sección 9 del Entendimiento: componente agnóstico del dominio, definición de terminado, densidad cómoda y compacta, textos traducibles y accesibilidad; además, estados de negocio sobre cuatro tonos (RN-004, RN-007, RN-010, RN-011, RN-012, RN-002; DEC-054).
**Dependencias:** US-066 y los requisitos comunes de US-051 a US-057.

#### Criterios de aceptación

- **AC-044.1:** NebulaStatusPipeline muestra las etapas de un documento y resalta la actual.
- **AC-044.2:** NebulaApprovalTrail muestra el historial de aprobaciones con responsable, fecha y decisión.
- **AC-044.3:** Las etapas, los estados y su mapeo a sub-estados y tonos los define el consumidor; la librería no conoce estados como «borrador», «aprobado» o «pagado».
- **AC-044.4:** Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.

**Pruebas relacionadas:** TC-XXX (ver el documento de casos de prueba)

---

### US-045 — Comparación de valores y flujo de actividad
**Pertenece a:** FEAT-008
**Prioridad:** No proporcionado

> Como desarrollador del generador de interfaces del ERP,
> quiero NebulaDiffViewer y NebulaActivityFeed,
> para comparar cambios de un registro y revisar la actividad reciente.

**Reglas de negocio aplicables:** Sección 9 del Entendimiento: componente agnóstico del dominio, definición de terminado, densidad cómoda y compacta, textos traducibles y accesibilidad (RN-004, RN-007, RN-010, RN-011, RN-012).
**Dependencias:** US-066 y los requisitos comunes de US-051 a US-057.

#### Criterios de aceptación

- **AC-045.1:** NebulaDiffViewer compara valores antes y después, campo por campo.
- **AC-045.2:** NebulaActivityFeed muestra el flujo de actividad agrupado por día.
- **AC-045.3:** Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.

**Pruebas relacionadas:** TC-XXX (ver el documento de casos de prueba)

---

### US-046 — Hilo de comentarios
**Pertenece a:** FEAT-008
**Prioridad:** No proporcionado

> Como desarrollador del generador de interfaces del ERP,
> quiero NebulaCommentThread, un hilo de comentarios,
> para conversar sobre un registro con menciones, respuestas y adjuntos.

**Reglas de negocio aplicables:** Sección 9 del Entendimiento: componente agnóstico del dominio, definición de terminado, densidad cómoda y compacta, textos traducibles y accesibilidad; además, persistencia a cargo de la aplicación, que envía, guarda y persiste los datos (RN-004, RN-007, RN-010, RN-011, RN-012, DEC-052; DEC-037, DEC-052).
**Dependencias:** US-066 y los requisitos comunes de US-051 a US-057.

#### Criterios de aceptación

- **AC-046.1:** NebulaCommentThread muestra comentarios con menciones, respuestas y adjuntos.
- **AC-046.2:** Los adjuntos de NebulaCommentThread vienen activados por defecto y pueden desactivarse.
- **AC-046.3:** NebulaCommentThread solo muestra estados y avisa con eventos; la aplicación guarda y persiste los adjuntos.
- **AC-046.4:** Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.

**Pruebas relacionadas:** TC-XXX (ver el documento de casos de prueba)

---

### US-047 — Separador, disposición, zona desplazable y atajos
**Pertenece a:** FEAT-009
**Prioridad:** No proporcionado

> Como desarrollador del generador de interfaces del ERP,
> quiero NebulaDivider, NebulaStack y NebulaGrid, NebulaScrollArea y NebulaKbd,
> para ordenar el contenido de una pantalla con piezas de disposición reutilizables.

**Reglas de negocio aplicables:** Sección 9 del Entendimiento: componente agnóstico del dominio, definición de terminado, densidad cómoda y compacta, textos traducibles y accesibilidad (RN-004, RN-007, RN-010, RN-011, RN-012).
**Dependencias:** US-066 y los requisitos comunes de US-051 a US-057.

#### Criterios de aceptación

- **AC-047.1:** NebulaDivider muestra un separador discreto, horizontal o vertical, con etiqueta opcional.
- **AC-047.2:** NebulaStack y NebulaGrid ofrecen primitivos de disposición con espaciado tomado de los tokens.
- **AC-047.3:** NebulaScrollArea muestra una zona desplazable con sombras de desbordamiento y barra discreta.
- **AC-047.4:** NebulaKbd muestra la representación de atajos de teclado, por ejemplo Ctrl K.
- **AC-047.5:** Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.

**Pruebas relacionadas:** TC-XXX (ver el documento de casos de prueba)

---

### US-048 — Densidad, cifras y estados en los 26 existentes
**Pertenece a:** FEAT-010
**Prioridad:** No proporcionado

> Como desarrollador del generador de interfaces del ERP,
> quiero que los 26 componentes existentes funcionen en densidad cómoda y compacta, usen cifras tabulares y asignen estados a los cuatro tonos,
> para que los componentes actuales cumplan los mismos requisitos que los nuevos.

**Reglas de negocio aplicables:** Sección 9 del Entendimiento: componente agnóstico del dominio, definición de terminado, densidad cómoda y compacta, textos traducibles y accesibilidad; además, actualización de los 26 componentes existentes a los mismos requisitos, cifras tabulares y a la derecha y estados de negocio sobre cuatro tonos (RN-004, RN-007, RN-010, RN-011, RN-012, RN-015, RN-003, RN-002; DEC-026, DEC-043).
**Dependencias:** US-051 (la densidad y el objetivo táctil); US-053 (las cifras y los estados); US-066 (el checklist obligatorio).

#### Criterios de aceptación

- **AC-048.1:** NebulaAreaChart, NebulaBarChart, NebulaDonutChart, NebulaSparkline y los 22 componentes existentes funcionan en modo cómodo y en modo compacto.
- **AC-048.2:** Los 26 componentes existentes muestran las cifras con números tabulares alineados a la derecha.
- **AC-048.3:** Los 26 componentes existentes asignan los estados como sub-estados a los cuatro tonos, con icono y texto.

**Pruebas relacionadas:** TC-XXX (ver el documento de casos de prueba)

---

### US-049 — Textos, pruebas y documentación de los 26 existentes
**Pertenece a:** FEAT-010
**Prioridad:** No proporcionado

> Como desarrollador del generador de interfaces del ERP,
> quiero que los 26 componentes existentes pasen sus textos fijos al diccionario, alcancen el umbral de pruebas y queden documentados en el catálogo,
> para que los componentes actuales alcancen la definición de terminado completa.

**Reglas de negocio aplicables:** Sección 9 del Entendimiento: componente agnóstico del dominio, definición de terminado, densidad cómoda y compacta, textos traducibles y accesibilidad; además, actualización de los 26 componentes existentes a los mismos requisitos y umbrales de calidad (RN-004, RN-007, RN-010, RN-011, RN-012, RN-015, RN-006; DEC-026, DEC-043, DEC-046).
**Dependencias:** US-052 (el diccionario inyectable); US-054 (el catálogo y las capturas); US-056 (los umbrales de pruebas).

#### Criterios de aceptación

- **AC-049.1:** Los textos fijos de los 26 componentes existentes salen del diccionario inyectable.
- **AC-049.2:** Los 26 componentes existentes alcanzan 80 % de cobertura y 60 % de mutación.
- **AC-049.3:** Los 26 componentes existentes están documentados en el catálogo con la matriz completa de capturas.

**Pruebas relacionadas:** TC-XXX (ver el documento de casos de prueba)

---

### US-050 — Extraer la carcasa y la tabla de la demo
**Pertenece a:** FEAT-011
**Prioridad:** No proporcionado

> Como desarrollador del generador de interfaces del ERP,
> quiero que NebulaSidebar, NebulaTopbar, NebulaTabStrip, NebulaAppContainer y NebulaTable vivan en la librería, sin datos de ejemplo ni estado compartido de la demo,
> para que la librería no dependa de la demo y los componentes se controlen solo con props, slots y servicios.

**Reglas de negocio aplicables:** Sección 9 del Entendimiento: componentes agnósticos del dominio (RN-007; DEC-017, DEC-049).
**Dependencias:** US-015 (NebulaTable); US-024 (NebulaSidebar); US-025 (NebulaTopbar); US-026 (NebulaTabStrip); US-027 (NebulaAppContainer).

#### Criterios de aceptación

- **AC-050.1:** NebulaSidebar, NebulaTopbar, NebulaTabStrip, NebulaAppContainer y NebulaTable están en @nebula/ui.
- **AC-050.2:** Estos cinco componentes se controlan por props, slots y servicios, sin importar datos de ejemplo ni el estado compartido de la demo.

**Pruebas relacionadas:** TC-XXX (ver el documento de casos de prueba)

---

### US-051 — Densidad cómoda y compacta, y objetivo táctil mínimo
**Pertenece a:** FEAT-012
**Prioridad:** No proporcionado

> Como desarrollador del generador de interfaces del ERP,
> quiero que cada componente tenga modo cómodo y modo compacto y un objetivo táctil de al menos 24×24 px CSS,
> para que los componentes sirvan tanto a pantallas amplias como a pantallas densas y táctiles.

**Reglas de negocio aplicables:** Sección 9 del Entendimiento: densidad cómoda y compacta (RN-004; DEC-009, DEC-057, DEC-007).
**Dependencias:** Ninguna de otras historias; la usan las historias de componentes.

#### Criterios de aceptación

- **AC-051.1:** El modo cómodo es el predeterminado y el modo compacto reduce las alturas de los controles, los espaciados y las filas de tabla.
- **AC-051.2:** Cada objetivo táctil mide al menos 24×24 px CSS, salvo la excepción por espaciado de WCAG 2.2, criterio 2.5.8, nivel AA.
- **AC-051.3:** Los componentes funcionan en las dos últimas versiones de Chrome, Edge, Firefox y Safari.
- **AC-051.4:** Los 44 px no son un requisito de aceptación.

> Dado que un objetivo táctil mide menos de 24×24 px CSS y no cumple la excepción por espaciado, cuando se revisa el componente, entonces el componente no se acepta.

**Pruebas relacionadas:** TC-XXX (ver el documento de casos de prueba)

---

### US-052 — Textos traducibles
**Pertenece a:** FEAT-013
**Prioridad:** No proporcionado

> Como desarrollador del generador de interfaces del ERP,
> quiero que los textos propios de la librería salgan de un diccionario inyectable,
> para que ningún texto interno quede fijo en un idioma.

**Reglas de negocio aplicables:** Sección 9 del Entendimiento: textos traducibles (RN-010; DEC-014).
**Dependencias:** Ninguna de otras historias; la usan las historias de componentes.

#### Criterios de aceptación

- **AC-052.1:** Los textos propios salen de un diccionario inyectable, con español por defecto e inglés incluido.
- **AC-052.2:** Los textos del dominio los aporta el generador de interfaces, no la librería.

> Dado que el diccionario se cambia a inglés, cuando NebulaFormActions se muestra, entonces el texto de «Guardar» aparece en inglés.

**Pruebas relacionadas:** TC-XXX (ver el documento de casos de prueba)

---

### US-053 — Cifras tabulares y estados sobre cuatro tonos
**Pertenece a:** FEAT-012
**Prioridad:** No proporcionado

> Como desarrollador del generador de interfaces del ERP,
> quiero que las cifras se muestren con números tabulares y que todo estado de negocio se asigne a uno de los cuatro tonos mediante un sub-estado,
> para que las cifras se lean alineadas y los estados no añadan colores nuevos.

**Reglas de negocio aplicables:** Sección 9 del Entendimiento: cifras tabulares y a la derecha y estados de negocio sobre cuatro tonos (RN-003, RN-002; DEC-011, DEC-012, DEC-054).
**Dependencias:** US-067 (el catálogo de sub-estados).

#### Criterios de aceptación

- **AC-053.1:** Los importes, las cantidades y los porcentajes de los componentes nuevos usan números tabulares alineados a la derecha.
- **AC-053.2:** Todo estado de negocio se asigna a uno de los cuatro tonos, éxito, información, advertencia o error, mediante un sub-estado; por ejemplo, borrador es información y cancelado es error.
- **AC-053.3:** Cada estado se distingue por icono y texto además del color, y la librería no añade colores.

> Dado que un estado de negocio es «borrador», cuando un componente lo muestra, entonces el estado se asigna al tono de información, con icono y texto.

**Pruebas relacionadas:** TC-XXX (ver el documento de casos de prueba)

---

### US-054 — Catálogo y regresión visual
**Pertenece a:** FEAT-014
**Prioridad:** No proporcionado

> Como Gestión de proyecto (usuario de la sesión),
> quiero que cada componente se documente en el catálogo Histoire y tenga pruebas de capturas con Playwright,
> para detectar cualquier cambio visual que no se haya aprobado.

**Reglas de negocio aplicables:** Sección 9 del Entendimiento: definición de terminado de un componente nuevo (RN-012; DEC-016, DEC-042).
**Dependencias:** US-066 (el checklist obligatorio).

#### Criterios de aceptación

- **AC-054.1:** Cada componente se documenta en Histoire, con cada estado en claro y oscuro.
- **AC-054.2:** Cada componente tiene pruebas de capturas con Playwright; un cambio visual sin aprobación hace fallar el pipeline.
- **AC-054.3:** La matriz completa de capturas, en claro y oscuro, cómodo y compacto y con movimiento reducido, se exige en cada componente del inventario.

**Pruebas relacionadas:** TC-XXX (ver el documento de casos de prueba)

---

### US-055 — Auditoría de accesibilidad
**Pertenece a:** FEAT-014
**Prioridad:** No proporcionado

> Como «El desarrollador», rol que audita y no una persona,
> quiero ejecutar la auditoría automática y la revisión manual con lector de pantalla antes de cada versión,
> para que cada versión publicada cumpla WCAG 2.2 AA.

**Reglas de negocio aplicables:** Sección 9 del Entendimiento: accesibilidad como criterio de aceptación (RN-011; DEC-008, DEC-055, DEC-046).
**Dependencias:** Ninguna de otras historias; la usan las historias de componentes.

#### Criterios de aceptación

- **AC-055.1:** Antes de cada versión, «El desarrollador» ejecuta la auditoría automática de accesibilidad y la revisión manual con lector de pantalla.
- **AC-055.2:** El texto tiene un contraste de al menos 4.5:1 y los controles y los iconos de al menos 3:1; por debajo de esos valores el componente no se acepta.
- **AC-055.3:** Cada componente muestra foco visible, se maneja por completo con teclado, da una etiqueta accesible a los controles de solo icono y respeta el movimiento reducido.
- **AC-055.4:** Ante un conflicto entre un efecto visual y la legibilidad prevalece la legibilidad.
- **AC-055.5:** La auditoría WCAG 2.2 AA pasada es una de las cuatro condiciones de cierre de la épica.

**Pruebas relacionadas:** TC-XXX (ver el documento de casos de prueba)

---

### US-056 — Umbrales de cobertura y mutación
**Pertenece a:** FEAT-014
**Prioridad:** No proporcionado

> Como Gestión de proyecto (usuario de la sesión),
> quiero que el código nuevo o modificado alcance 80 % de cobertura y 60 % de mutación,
> para que lo que se publica esté protegido por pruebas.

**Reglas de negocio aplicables:** Sección 9 del Entendimiento: umbrales de calidad (RN-006; DEC-015, DEC-046).
**Dependencias:** Ninguna de otras historias; la usan las historias de componentes.

#### Criterios de aceptación

- **AC-056.1:** El código nuevo o modificado con 80 % de cobertura y 60 % de mutación cumple el umbral; con menos, no cumple.
- **AC-056.2:** El código antiguo con línea base baja, aproximadamente 13 % de cobertura y 17 % de mutación según lo declarado por Gestión de proyecto, no queda bloqueado por el umbral hasta que la línea base lo permita.
- **AC-056.3:** Los 26 componentes existentes alcanzan 80 % de cobertura y 60 % de mutación como condición de cierre de la épica.

> Dado que el código nuevo de un componente tiene 75 % de cobertura, cuando se evalúa el umbral de calidad, entonces el componente no cumple.

**Pruebas relacionadas:** TC-XXX (ver el documento de casos de prueba)

---

### US-057 — Presupuesto de rendimiento
**Pertenece a:** FEAT-014
**Prioridad:** No proporcionado

> Como desarrollador del generador de interfaces del ERP,
> quiero un presupuesto de peso y fluidez por punto de entrada, con 60 fps como referencia,
> para que importar un componente no engorde la aplicación que lo usa.

**Reglas de negocio aplicables:** Sección 9 del Entendimiento: dependencias pesadas (RN-013; DEC-019, DEC-030, DEC-023).
**Dependencias:** Ninguna de otras historias; la usan las historias de componentes.

#### Criterios de aceptación

- **AC-057.1:** El presupuesto de peso se mide por punto de entrada, es decir, por la importación de un componente suelto.
- **AC-057.2:** Un punto de entrada con JS de hasta 60 kB y CSS de hasta 10 kB gzip cumple la base del presupuesto.
- **AC-057.3:** El presupuesto puede ampliarse hasta 100 kB de JS y 15 kB de CSS gzip por punto de entrada.
- **AC-057.4:** Las bibliotecas pesadas se cargan de forma diferida: importar solo NebulaButton no arrastra el editor enriquecido.

**Pruebas relacionadas:** TC-XXX (ver el documento de casos de prueba)

---

### US-058 — Empaquetado y publicación
**Pertenece a:** FEAT-016
**Prioridad:** No proporcionado

> Como desarrollador del generador de interfaces del ERP,
> quiero que @nebula/tokens y @nebula/ui se publiquen en el registro npm público con licencia MIT,
> para actualizar la dependencia del generador con versiones controladas.

**Reglas de negocio aplicables:** Sección 9 del Entendimiento: versionado semántico de la API pública, entrega y publicación y nombre de publicación (RN-005, RN-008, RN-009; DEC-004, DEC-005, DEC-006, DEC-020, DEC-018).
**Dependencias:** US-056 (el pipeline en verde con los umbrales de pruebas); US-066 (el checklist obligatorio).

#### Criterios de aceptación

- **AC-058.1:** @nebula/tokens y @nebula/ui se publican en el registro npm público con licencia MIT desde la integración continua, solo tras aprobación.
- **AC-058.2:** Cada cambio entra por pull request con commit convencional y un Changeset, con el pipeline en verde.
- **AC-058.3:** Un cambio de props, eventos, slots, servicios, directivas o nombres de tokens se publica como cambio mayor; un ajuste solo de valores de tokens se publica como cambio menor.
- **AC-058.4:** Si el scope @nebula está ocupado en npm, se publica con otro nombre definido mediante un ADR antes de la primera publicación.

> Dado que un cambio renombra un token CSS, cuando se publica, entonces la versión es un cambio mayor.

**Pruebas relacionadas:** TC-XXX (ver el documento de casos de prueba)

---

### US-059 — Gobierno de diseño por ADR
**Pertenece a:** FEAT-015
**Prioridad:** No proporcionado

> Como Gestión de proyecto (usuario de la sesión),
> quiero que todo cambio de diseño que DESIGN.md no cubre se registre en un ADR y lo apruebe yo antes de enmendar DESIGN.md,
> para que DESIGN.md no se modifique sin autorización.

**Reglas de negocio aplicables:** Sección 9 del Entendimiento: gobierno del diseño por ADR (RN-001; DEC-010, DEC-024, DEC-035).
**Dependencias:** US-066 (el checklist obligatorio que sustituye al ADR por componente).

#### Criterios de aceptación

- **AC-059.1:** Cada cambio de diseño que DESIGN.md no cubre se registra en un ADR.
- **AC-059.2:** Solo Gestión de proyecto autoriza la enmienda a DESIGN.md; sin su aprobación no se enmienda.
- **AC-059.3:** La implementación no modifica DESIGN.md para justificarse; las ambigüedades se anotan en DEMO-NOTES.md.
- **AC-059.4:** Un componente que DESIGN.md no define puede incluirse si cumple el checklist obligatorio, sin un ADR por componente.

**Pruebas relacionadas:** TC-XXX (ver el documento de casos de prueba)

---

### US-060 — Iconografía
**Pertenece a:** FEAT-012
**Prioridad:** No proporcionado

> Como desarrollador del generador de interfaces del ERP,
> quiero que los componentes usen Lucide como registro base de iconos e integren AnimateIcons de forma opcional,
> para que la librería funcione con o sin iconos animados.

**Reglas de negocio aplicables:** Sección 9 del Entendimiento: iconografía (RN-014; DEC-013).
**Dependencias:** Ninguna de otras historias; la usan las historias de componentes.

#### Criterios de aceptación

- **AC-060.1:** Los componentes usan Lucide como registro base de iconos.
- **AC-060.2:** AnimateIcons se integra de forma opcional mediante el registro de iconos (registerIcons()) donde aporta animación.
- **AC-060.3:** Sin AnimateIcons registrado, los iconos siguen funcionando con Lucide.

**Pruebas relacionadas:** TC-XXX (ver el documento de casos de prueba)

---

### US-061 — Gantt, agenda de recursos y organigrama
**Pertenece a:** FEAT-017
**Prioridad:** No proporcionado

> Como desarrollador del generador de interfaces del ERP,
> quiero NebulaGanttChart, NebulaResourceScheduler y NebulaOrgChart,
> para planear proyectos y recursos con componentes reutilizables.

**Reglas de negocio aplicables:** Sección 9 del Entendimiento: componente agnóstico del dominio, definición de terminado, densidad cómoda y compacta, textos traducibles y accesibilidad; además, dependencias pesadas (RN-004, RN-007, RN-010, RN-011, RN-012, RN-013; DEC-031, DEC-051, DEC-022).
**Dependencias:** US-066 y los requisitos comunes de US-051 a US-057.

#### Criterios de aceptación

- **AC-061.1:** NebulaGanttChart muestra un diagrama de Gantt con dependencias y arrastre.
- **AC-061.2:** NebulaResourceScheduler muestra una agenda de recursos por día o por semana.
- **AC-061.3:** NebulaOrgChart muestra un organigrama jerárquico.
- **AC-061.4:** NebulaGanttChart envuelve su biblioteca externa pesada, la viste con los tokens, la mantiene dentro de @nebula/ui y la carga de forma diferida.
- **AC-061.5:** Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.

**Pruebas relacionadas:** TC-XXX (ver el documento de casos de prueba)

---

### US-062 — Editor de texto enriquecido y editor de flujos
**Pertenece a:** FEAT-017
**Prioridad:** No proporcionado

> Como desarrollador del generador de interfaces del ERP,
> quiero NebulaRichTextEditor y NebulaFlowEditor,
> para editar texto con formato y dibujar flujos sin construir esos editores en cada proyecto.

**Reglas de negocio aplicables:** Sección 9 del Entendimiento: componente agnóstico del dominio, definición de terminado, densidad cómoda y compacta, textos traducibles y accesibilidad; además, dependencias pesadas (RN-004, RN-007, RN-010, RN-011, RN-012, RN-013; DEC-031, DEC-051, DEC-022).
**Dependencias:** US-066 y los requisitos comunes de US-051 a US-057.

#### Criterios de aceptación

- **AC-062.1:** NebulaRichTextEditor ofrece un editor de texto enriquecido.
- **AC-062.2:** NebulaFlowEditor ofrece un editor visual de flujos.
- **AC-062.3:** NebulaRichTextEditor y NebulaFlowEditor envuelven su biblioteca externa pesada, la visten con los tokens, la mantienen dentro de @nebula/ui y la cargan de forma diferida.
- **AC-062.4:** Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.

**Pruebas relacionadas:** TC-XXX (ver el documento de casos de prueba)

---

### US-063 — Tablas virtualizada, dinámica y de renglones editables
**Pertenece a:** FEAT-017
**Prioridad:** No proporcionado

> Como desarrollador del generador de interfaces del ERP,
> quiero NebulaVirtualTable, NebulaPivotTable y NebulaEditableLineGrid,
> para trabajar con miles de filas, resúmenes dinámicos y líneas de factura u orden.

**Reglas de negocio aplicables:** Sección 9 del Entendimiento: componente agnóstico del dominio, definición de terminado, densidad cómoda y compacta, textos traducibles y accesibilidad; además, cifras tabulares y a la derecha (RN-004, RN-007, RN-010, RN-011, RN-012, RN-003; DEC-031, DEC-051).
**Dependencias:** US-066 y los requisitos comunes de US-051 a US-057.

#### Criterios de aceptación

- **AC-063.1:** NebulaVirtualTable muestra una tabla virtualizada para miles de filas.
- **AC-063.2:** NebulaPivotTable muestra una tabla dinámica.
- **AC-063.3:** NebulaEditableLineGrid muestra una rejilla de renglones editable para líneas de factura u orden, que se editan en la rejilla.
- **AC-063.4:** Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.

**Pruebas relacionadas:** TC-XXX (ver el documento de casos de prueba)

---

### US-064 — Tablero de widgets y paleta de comandos
**Pertenece a:** FEAT-017
**Prioridad:** No proporcionado

> Como desarrollador del generador de interfaces del ERP,
> quiero NebulaWidgetBoard y NebulaCommandPalette,
> para reorganizar paneles y llegar a una vista o acción desde el teclado.

**Reglas de negocio aplicables:** Sección 9 del Entendimiento: componente agnóstico del dominio, definición de terminado, densidad cómoda y compacta, textos traducibles y accesibilidad; además, gobierno del diseño por ADR; el tablero y la paleta se acotaron por los ADR 0017 y 0018 (RN-004, RN-007, RN-010, RN-011, RN-012, RN-001; DEC-031, DEC-051, DEC-022).
**Dependencias:** US-066 y los requisitos comunes de US-051 a US-057.

#### Criterios de aceptación

- **AC-064.1:** NebulaWidgetBoard permite reorganizar los widgets solo en modo de edición explícito.
- **AC-064.2:** NebulaCommandPalette busca vistas y acciones de navegación y no busca registros.
- **AC-064.3:** Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.

**Pruebas relacionadas:** TC-XXX (ver el documento de casos de prueba)

---

### US-065 — Vista de impresión y visor de documentos
**Pertenece a:** FEAT-018
**Prioridad:** No proporcionado

> Como desarrollador del generador de interfaces del ERP,
> quiero NebulaPrintView y NebulaDocumentViewer,
> para imprimir y consultar documentos sin recurrir a NebulaLightbox.

**Reglas de negocio aplicables:** Sección 9 del Entendimiento: componente agnóstico del dominio, definición de terminado, densidad cómoda y compacta, textos traducibles y accesibilidad (RN-004, RN-007, RN-010, RN-011, RN-012; DEC-040, DEC-053).
**Dependencias:** US-066 y los requisitos comunes de US-051 a US-057.

#### Criterios de aceptación

- **AC-065.1:** NebulaPrintView aplica una hoja de estilo de impresión y llama a imprimir del navegador.
- **AC-065.2:** NebulaDocumentViewer muestra documentos, por ejemplo PDF, con navegación de páginas.
- **AC-065.3:** Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.

**Pruebas relacionadas:** TC-XXX (ver el documento de casos de prueba)

---

### US-066 — Checklist obligatorio de validación
**Pertenece a:** FEAT-015
**Prioridad:** No proporcionado

> Como Gestión de proyecto (usuario de la sesión),
> quiero un checklist obligatorio y no negociable, derivado de DESIGN.md con métricas generales, que todo componente deba pasar,
> para validar que cada componente está bien planeado sin escribir un ADR por componente.

**Reglas de negocio aplicables:** Sección 9 del Entendimiento: gobierno del diseño por ADR (RN-001; DEC-035, DEC-045).
**Dependencias:** DESIGN.md, de donde el asistente de la sesión deriva los criterios.

#### Criterios de aceptación

- **AC-066.1:** El asistente de la sesión elabora los criterios y el checklist a partir de DESIGN.md, con métricas generales.
- **AC-066.2:** Gestión de proyecto aprueba los criterios y el checklist antes de que se usen para aceptar componentes.
- **AC-066.3:** Un componente que no pasa el checklist no se acepta, y la exigencia no se negocia caso por caso.
- **AC-066.4:** Un componente que no está en DESIGN.md puede incluirse si cumple el checklist.
- **AC-066.5:** Las reglas de visibilidad de NebulaPagination y NebulaCounterBadge forman parte del checklist para la revisión de Gestión de proyecto.

**Pruebas relacionadas:** TC-XXX (ver el documento de casos de prueba)

---

### US-067 — Catálogo de sub-estados
**Pertenece a:** FEAT-015
**Prioridad:** No proporcionado

> Como Gestión de proyecto (usuario de la sesión),
> quiero que el asistente de la sesión elabore el catálogo de sub-estados que se aplican a los cuatro tonos y que yo lo apruebe,
> para que cada estado de negocio tenga un tono, un icono y un texto definidos.

**Reglas de negocio aplicables:** Sección 9 del Entendimiento: estados de negocio sobre cuatro tonos (RN-002; DEC-054, DEC-012).
**Dependencias:** Ninguna de otras historias.

#### Criterios de aceptación

- **AC-067.1:** El asistente de la sesión elabora el catálogo completo de sub-estados.
- **AC-067.2:** Gestión de proyecto aprueba el catálogo de sub-estados.
- **AC-067.3:** Cada sub-estado del catálogo se asigna a uno de los cuatro tonos; por ejemplo, borrador es información y cancelado es error.

**Pruebas relacionadas:** TC-XXX (ver el documento de casos de prueba)

---

### US-068 — Guías y manuales públicos
**Pertenece a:** FEAT-016
**Prioridad:** No proporcionado

> Como usuario de la librería publicada,
> quiero guías y manuales en este repositorio para armar componentes siguiendo un procedimiento,
> para armar componentes sin depender de quien construyó la librería.

**Reglas de negocio aplicables:** Sección 9 del Entendimiento: componentes agnósticos del dominio (RN-007; DEC-036).
**Dependencias:** US-058 (la publicación de la librería).

#### Criterios de aceptación

- **AC-068.1:** El repositorio incluye guías y manuales públicos para armar componentes después de la publicación.
- **AC-068.2:** Las guías están dirigidas a cualquier usuario de la librería publicada, y no solo al generador de interfaces del ERP.

**Pruebas relacionadas:** TC-XXX (ver el documento de casos de prueba)

---

### US-069 — Adopción de los componentes por la demo
**Pertenece a:** FEAT-011
**Prioridad:** No proporcionado

> Como Gestión de proyecto (usuario de la sesión),
> quiero que la demostración use los nuevos componentes en lugar de sus copias locales,
> para que la demo valide visualmente los componentes reales de la librería.

**Reglas de negocio aplicables:** Sección 9 del Entendimiento: renombrar un componente obliga a un cambio mayor (RN-005; DEC-049).
**Dependencias:** US-012 (NebulaForm); US-015 (NebulaTable); US-024 (NebulaSidebar); US-025 (NebulaTopbar); US-026 (NebulaTabStrip); US-050 (la extracción de la carcasa y la tabla).

#### Criterios de aceptación

- **AC-069.1:** La demo elimina sus copias locales de la barra lateral, las pestañas, la barra superior, la tabla y el formulario.
- **AC-069.2:** La demo usa los nuevos componentes con sus nombres reales, sin alias.
- **AC-069.3:** Los adaptadores de datos ficticios, las vistas, los datos de ejemplo y el estado propio de la demo se quedan en la demo y no se convierten en componentes.

**Pruebas relacionadas:** TC-XXX (ver el documento de casos de prueba)

---

### US-070 — Formatos regionales
**Pertenece a:** FEAT-013
**Prioridad:** No proporcionado

> Como desarrollador del generador de interfaces del ERP,
> quiero tres formatos regionales base, aplicables a los componentes con diferencias por país,
> para que fechas, números y máscaras se adapten al país de la aplicación.

**Reglas de negocio aplicables:** Sección 9 del Entendimiento: textos traducibles (RN-010; DEC-038, DEC-056).
**Dependencias:** Ninguna de otras historias; la usan las historias de componentes.

#### Criterios de aceptación

- **AC-070.1:** Los tres formatos regionales base son México, Estados Unidos y Canadá, y se aplican a los componentes que tienen una diferencia por país.
- **AC-070.2:** México es el formato regional por defecto.
- **AC-070.3:** Quien use la librería puede añadir el formato de otro país desde un archivo de configuración, indicado con una propiedad del componente o precargado con un comando.

**Pruebas relacionadas:** TC-XXX (ver el documento de casos de prueba)

---

<!-- FORMATO: instrucción de repetición; el bloque de historia se repite por cada US y esta línea no se copia.
*(Repetir bloque "User Story" por cada US de la iniciativa)*
-->

---

## Tabla resumen de trazabilidad

| Epic | Feature | User Story | AC | Test Case | Prioridad | Estado |
|---|---|---|---|---|---|---|
| EPIC-001 | FEAT-001 | US-001 | AC-001.1, AC-001.2, AC-001.3 | TC-XXX | No proporcionado | Listo |
| EPIC-001 | FEAT-001 | US-002 | AC-002.1, AC-002.2, AC-002.3 | TC-XXX | No proporcionado | Listo |
| EPIC-001 | FEAT-001 | US-003 | AC-003.1, AC-003.2, AC-003.3, AC-003.4 | TC-XXX | No proporcionado | Listo |
| EPIC-001 | FEAT-001 | US-004 | AC-004.1, AC-004.2, AC-004.3, AC-004.4 | TC-XXX | No proporcionado | Listo |
| EPIC-001 | FEAT-001 | US-005 | AC-005.1, AC-005.2, AC-005.3 | TC-XXX | No proporcionado | Listo |
| EPIC-001 | FEAT-001 | US-006 | AC-006.1, AC-006.2, AC-006.3, AC-006.4, AC-006.5 | TC-XXX | No proporcionado | Listo |
| EPIC-001 | FEAT-001 | US-007 | AC-007.1, AC-007.2, AC-007.3, AC-007.4 | TC-XXX | No proporcionado | Listo |
| EPIC-001 | FEAT-001 | US-008 | AC-008.1, AC-008.2, AC-008.3 | TC-XXX | No proporcionado | Listo |
| EPIC-001 | FEAT-001 | US-009 | AC-009.1, AC-009.2 | TC-XXX | No proporcionado | Listo |
| EPIC-001 | FEAT-001 | US-010 | AC-010.1, AC-010.2, AC-010.3 | TC-XXX | No proporcionado | Listo |
| EPIC-001 | FEAT-001 | US-011 | AC-011.1, AC-011.2, AC-011.3, AC-011.4 | TC-XXX | No proporcionado | Listo |
| EPIC-001 | FEAT-002 | US-012 | AC-012.1, AC-012.2, AC-012.3 | TC-XXX | No proporcionado | Listo |
| EPIC-001 | FEAT-002 | US-013 | AC-013.1, AC-013.2, AC-013.3, AC-013.4 | TC-XXX | No proporcionado | Listo |
| EPIC-001 | FEAT-002 | US-014 | AC-014.1, AC-014.2, AC-014.3, AC-014.4 | TC-XXX | No proporcionado | Listo |
| EPIC-001 | FEAT-003 | US-015 | AC-015.1, AC-015.2, AC-015.3, AC-015.4 | TC-XXX | No proporcionado | Listo |
| EPIC-001 | FEAT-003 | US-016 | AC-016.1, AC-016.2, AC-016.3, AC-016.4 | TC-XXX | No proporcionado | Listo |
| EPIC-001 | FEAT-003 | US-017 | AC-017.1, AC-017.2, AC-017.3, AC-017.4 | TC-XXX | No proporcionado | Listo |
| EPIC-001 | FEAT-003 | US-018 | AC-018.1, AC-018.2, AC-018.3 | TC-XXX | No proporcionado | Listo |
| EPIC-001 | FEAT-003 | US-019 | AC-019.1, AC-019.2, AC-019.3, AC-019.4 | TC-XXX | No proporcionado | Listo |
| EPIC-001 | FEAT-003 | US-020 | AC-020.1, AC-020.2 | TC-XXX | No proporcionado | Listo |
| EPIC-001 | FEAT-003 | US-021 | AC-021.1, AC-021.2, AC-021.3 | TC-XXX | No proporcionado | Listo |
| EPIC-001 | FEAT-003 | US-022 | AC-022.1, AC-022.2, AC-022.3, AC-022.4 | TC-XXX | No proporcionado | Listo |
| EPIC-001 | FEAT-004 | US-023 | AC-023.1, AC-023.2, AC-023.3, AC-023.4, AC-023.5 | TC-XXX | No proporcionado | Listo |
| EPIC-001 | FEAT-004 | US-024 | AC-024.1, AC-024.2 | TC-XXX | No proporcionado | Listo |
| EPIC-001 | FEAT-004 | US-025 | AC-025.1, AC-025.2 | TC-XXX | No proporcionado | Listo |
| EPIC-001 | FEAT-004 | US-026 | AC-026.1, AC-026.2 | TC-XXX | No proporcionado | Listo |
| EPIC-001 | FEAT-004 | US-027 | AC-027.1, AC-027.2, AC-027.3, AC-027.4, AC-027.5 | TC-XXX | No proporcionado | Listo |
| EPIC-001 | FEAT-004 | US-028 | AC-028.1, AC-028.2, AC-028.3, AC-028.4 | TC-XXX | No proporcionado | Listo |
| EPIC-001 | FEAT-004 | US-029 | AC-029.1, AC-029.2, AC-029.3 | TC-XXX | No proporcionado | Listo |
| EPIC-001 | FEAT-005 | US-030 | AC-030.1, AC-030.2, AC-030.3, AC-030.4 | TC-XXX | No proporcionado | Listo |
| EPIC-001 | FEAT-005 | US-031 | AC-031.1, AC-031.2, AC-031.3 | TC-XXX | No proporcionado | Listo |
| EPIC-001 | FEAT-005 | US-032 | AC-032.1, AC-032.2, AC-032.3, AC-032.4, AC-032.5, AC-032.6 | TC-XXX | No proporcionado | Listo |
| EPIC-001 | FEAT-005 | US-033 | AC-033.1, AC-033.2, AC-033.3 | TC-XXX | No proporcionado | Listo |
| EPIC-001 | FEAT-005 | US-034 | AC-034.1, AC-034.2 | TC-XXX | No proporcionado | Listo |
| EPIC-001 | FEAT-006 | US-035 | AC-035.1, AC-035.2, AC-035.3, AC-035.4 | TC-XXX | No proporcionado | Listo |
| EPIC-001 | FEAT-006 | US-036 | AC-036.1, AC-036.2, AC-036.3, AC-036.4, AC-036.5 | TC-XXX | No proporcionado | Listo |
| EPIC-001 | FEAT-006 | US-037 | AC-037.1, AC-037.2, AC-037.3 | TC-XXX | No proporcionado | Listo |
| EPIC-001 | FEAT-006 | US-038 | AC-038.1, AC-038.2, AC-038.3 | TC-XXX | No proporcionado | Listo |
| EPIC-001 | FEAT-007 | US-039 | AC-039.1, AC-039.2, AC-039.3, AC-039.4, AC-039.5, AC-039.6 | TC-XXX | No proporcionado | Listo |
| EPIC-001 | FEAT-007 | US-040 | AC-040.1, AC-040.2, AC-040.3, AC-040.4, AC-040.5, AC-040.6 | TC-XXX | No proporcionado | Listo |
| EPIC-001 | FEAT-007 | US-041 | AC-041.1, AC-041.2, AC-041.3, AC-041.4, AC-041.5, AC-041.6, AC-041.7 | TC-XXX | No proporcionado | Listo |
| EPIC-001 | FEAT-007 | US-042 | AC-042.1, AC-042.2 | TC-XXX | No proporcionado | Listo |
| EPIC-001 | FEAT-008 | US-043 | AC-043.1, AC-043.2, AC-043.3 | TC-XXX | No proporcionado | Listo |
| EPIC-001 | FEAT-008 | US-044 | AC-044.1, AC-044.2, AC-044.3, AC-044.4 | TC-XXX | No proporcionado | Listo |
| EPIC-001 | FEAT-008 | US-045 | AC-045.1, AC-045.2, AC-045.3 | TC-XXX | No proporcionado | Listo |
| EPIC-001 | FEAT-008 | US-046 | AC-046.1, AC-046.2, AC-046.3, AC-046.4 | TC-XXX | No proporcionado | Listo |
| EPIC-001 | FEAT-009 | US-047 | AC-047.1, AC-047.2, AC-047.3, AC-047.4, AC-047.5 | TC-XXX | No proporcionado | Listo |
| EPIC-001 | FEAT-010 | US-048 | AC-048.1, AC-048.2, AC-048.3 | TC-XXX | No proporcionado | Listo |
| EPIC-001 | FEAT-010 | US-049 | AC-049.1, AC-049.2, AC-049.3 | TC-XXX | No proporcionado | Listo |
| EPIC-001 | FEAT-011 | US-050 | AC-050.1, AC-050.2 | TC-XXX | No proporcionado | Listo |
| EPIC-001 | FEAT-012 | US-051 | AC-051.1, AC-051.2, AC-051.3, AC-051.4 | TC-XXX | No proporcionado | Listo |
| EPIC-001 | FEAT-013 | US-052 | AC-052.1, AC-052.2 | TC-XXX | No proporcionado | Listo |
| EPIC-001 | FEAT-012 | US-053 | AC-053.1, AC-053.2, AC-053.3 | TC-XXX | No proporcionado | Listo |
| EPIC-001 | FEAT-014 | US-054 | AC-054.1, AC-054.2, AC-054.3 | TC-XXX | No proporcionado | Listo |
| EPIC-001 | FEAT-014 | US-055 | AC-055.1, AC-055.2, AC-055.3, AC-055.4, AC-055.5 | TC-XXX | No proporcionado | Listo |
| EPIC-001 | FEAT-014 | US-056 | AC-056.1, AC-056.2, AC-056.3 | TC-XXX | No proporcionado | Listo |
| EPIC-001 | FEAT-014 | US-057 | AC-057.1, AC-057.2, AC-057.3, AC-057.4 | TC-XXX | No proporcionado | Listo |
| EPIC-001 | FEAT-016 | US-058 | AC-058.1, AC-058.2, AC-058.3, AC-058.4 | TC-XXX | No proporcionado | Listo |
| EPIC-001 | FEAT-015 | US-059 | AC-059.1, AC-059.2, AC-059.3, AC-059.4 | TC-XXX | No proporcionado | Listo |
| EPIC-001 | FEAT-012 | US-060 | AC-060.1, AC-060.2, AC-060.3 | TC-XXX | No proporcionado | Listo |
| EPIC-001 | FEAT-017 | US-061 | AC-061.1, AC-061.2, AC-061.3, AC-061.4, AC-061.5 | TC-XXX | No proporcionado | Listo |
| EPIC-001 | FEAT-017 | US-062 | AC-062.1, AC-062.2, AC-062.3, AC-062.4 | TC-XXX | No proporcionado | Listo |
| EPIC-001 | FEAT-017 | US-063 | AC-063.1, AC-063.2, AC-063.3, AC-063.4 | TC-XXX | No proporcionado | Listo |
| EPIC-001 | FEAT-017 | US-064 | AC-064.1, AC-064.2, AC-064.3 | TC-XXX | No proporcionado | Listo |
| EPIC-001 | FEAT-018 | US-065 | AC-065.1, AC-065.2, AC-065.3 | TC-XXX | No proporcionado | Listo |
| EPIC-001 | FEAT-015 | US-066 | AC-066.1, AC-066.2, AC-066.3, AC-066.4, AC-066.5 | TC-XXX | No proporcionado | Listo |
| EPIC-001 | FEAT-015 | US-067 | AC-067.1, AC-067.2, AC-067.3 | TC-XXX | No proporcionado | Listo |
| EPIC-001 | FEAT-016 | US-068 | AC-068.1, AC-068.2 | TC-XXX | No proporcionado | Listo |
| EPIC-001 | FEAT-011 | US-069 | AC-069.1, AC-069.2, AC-069.3 | TC-XXX | No proporcionado | Listo |
| EPIC-001 | FEAT-013 | US-070 | AC-070.1, AC-070.2, AC-070.3 | TC-XXX | No proporcionado | Listo |
