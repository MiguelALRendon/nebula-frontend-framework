# Preguntas de la segunda ronda — EPIC-2026-001

Son las **sub-preguntas** que quedaron abiertas con tus respuestas de la primera ronda (anticipaste que habría una segunda). Es la **última ronda permitida** de ese tipo en el flujo, así que si algo no se puede responder, di **NO SE PUEDE RESPONDER** más el motivo y queda diferido.

Antes de contestar, revisa el inventario que pediste: **`COMPONENTES-EPIC-2026-001.md`** (raíz del proyecto). La pregunta Q-025 te pide aprobarlo.

Q-030 aclara tu respuesta «1» a la pregunta de accesibilidad (Q-020): al contestar Q-030 se cierra también Q-020.

Al final: **DIFERIR LO DEMÁS: <motivo>** si quieres cerrar de golpe lo que no contestes.

---

## Q-023 · nombres appcontainer  *(sub-pregunta de Q-002)*

(1) AppContainer, ¿es el mismo componente que NWorkspace (fila 50 de la lista, la carcasa que une barra lateral, barra superior y pestañas) con otro nombre, o es un componente adicional? (2) Convención de nombres, toda en inglés: ¿llevan todos el prefijo N (NSidebar, NTopbar, NTabStrip) y AppContainer sin prefijo, o todos con prefijo (NAppContainer), o ninguno?

*Por qué se pregunta:* Define el nombre y el conteo de la carcasa y la convención que seguirán los 100 y los 26.

**Respuesta:**

Nebula[Contenedor], es básicamente lo que ya tienes hoy en día, solo sustituir la N por Nebula al inicio de todo, el resto del nombre será en inglés. Tú mismo me proopusiste NWorkspace, supongo que con ese te refeires al interior renderizador de la app, determina si tu componente y mi idea es lo mismo o si refieren a cosas distintas, por favor.
---

## Q-024 · adopcion demo alias  *(sub-pregunta de Q-002)*

(1) ¿La demostración pasa a usar los componentes de la librería y se eliminan sus copias locales (barra lateral, pestañas, barra superior y tabla de proyectos)? (2) Los nombres actuales de la demostración (NavNode, TabStrip, AppTopbar): ¿se conservan como alias o se renombran asumiendo un cambio de versión mayor (ADR 0009)?

*Por qué se pregunta:* Define el alcance de la historia de migración y la compatibilidad de nombres.

**Respuesta:**

Correcto, se eliminan para usar los nuevos, aplica para todo (Creo que esto resuelve la segunda pregunta que tienes), no hay alias, se tienen que usar los nombres reales de lso componentes
---

## Q-025 · aprobacion inventario completo  *(sub-pregunta de Q-002)*

Se preparó el inventario completo que pediste, en COMPONENTES-EPIC-2026-001.md (raíz del proyecto): los 100 nuevos, los 26 existentes de la librería actual («de aquí»), las piezas de la demo que se convierten en componentes («de allá») y AppContainer. ¿Lo apruebas tal como está, o qué agregas, quitas o mueves?

*Por qué se pregunta:* Es el conteo real y la base para las historias; lo pidió el solicitante.

**Respuesta:**

apruebo el inventario
---

## Q-026 · orden descripcion nivel complejo  *(sub-pregunta de Q-003)*

Sobre los diez elementos de mayor complejidad que ahora entran en esta épica: (1) ¿Van antes, después o en paralelo a los 100? (2) Describe en una frase qué debe hacer cada uno, en especial la rejilla de renglones editable (qué se edita y dónde) y el tablero de widgets (qué widgets y qué se reorganiza); para Gantt, agenda de recursos, organigrama, editor de texto enriquecido, editor de flujos, tabla virtualizada, tabla dinámica y paleta de comandos basta una frase cada uno.

*Por qué se pregunta:* Sin descripción funcional no se pueden redactar historias ni criterios de aceptación sin inventar.

**Respuesta:**

En paralelo, dentro de la lista de cosas por hacer pueden ir hasta el final (Así el agente las manda al último), pero se respeta que estén en la misma lista
---

## Q-027 · persistencia envio datos  *(sub-pregunta de Q-012)*

Para NFileUpload, NCombobox, NColumnChooser, NAutosaveIndicator y NCommentThread, que quedan activados por defecto: ¿el componente solo muestra estados y avisa con eventos, y la aplicación que lo usa es quien envía, guarda y persiste los datos? ¿O el propio componente realiza el envío o el guardado (por ejemplo subir el archivo a una dirección o guardar columnas en la memoria local del navegador)? Indica la opción por componente.

*Por qué se pregunta:* Define el límite entre la librería y el servidor (el servidor está fuera de alcance) y los criterios de aceptación de cinco componentes.

**Respuesta:**

No, ya es la app que lo gestiona el que los envía, nosotros solo estámos haciendo más cómodo el camino
---

## Q-028 · impresion documentos v1  *(sub-pregunta de Q-015)*

Dijiste que NLightbox admite imágenes, impresión y documento, pero la versión 1 excluía impresión y PDF. ¿Qué cambia? (a) Solo NLightbox puede mostrar documentos (por ejemplo PDF con el visor del navegador) e invocar imprimir; las hojas de estilo de impresión y las vistas de documento (facturas, reportes) siguen fuera de la versión 1; (b) la impresión y las vistas de documento entran completas en la versión 1 (se enmendaría la constitución); (c) otra.

*Por qué se pregunta:* Sin esto la exclusión de impresión y PDF y el criterio de NLightbox se contradicen.

**Respuesta:**

que cambia? QUe habría un componente para cada uno y ya, te estás peleando con fantasmas y la respuesta era más simple
---

## Q-029 · estados neutros cuatro tonos  *(sub-pregunta de Q-017)*

Con cuatro tonos (éxito, información, advertencia, error): (1) ¿cómo se muestra un estado que no es ninguno de los cuatro (por ejemplo «borrador» o «cancelado»)? (a) texto con icono sin tono de color, usando el gris de texto secundario que ya existe; (b) con el tono de información; (c) otra. (2) Esta decisión revierte el ADR 0006 y la enmienda A3 de DESIGN.md que se aplicó con cinco tonos: ¿autorizas que se escriba un ADR que sustituya al 0006 y se corrija DESIGN.md a cuatro tonos?

*Por qué se pregunta:* Los estados de negocio necesitan una regla para lo que no es ninguno de los cuatro y la reversión toca un ADR aceptado y DESIGN.md.

**Respuesta:**

define sub-estados que se apliquen a esos 4 tonos y ya, por ejemplo borrador es información y cancelado es error, así de simple
---

## Q-030 · responsable accesibilidad respuesta  *(sub-pregunta de Q-020)*

Tu respuesta a la pregunta de quién ejecuta la auditoría de accesibilidad fue «1» y no puedo interpretarla sin suponer. ¿Qué quisiste decir? Por ejemplo: (a) una sola persona hace tanto la auditoría automática como la revisión manual con lector de pantalla (¿quién?); (b) la opción 1 de la pregunta (la auditoría automática la ejecuta alguien definido); (c) aún no hay responsable. Indica también si la auditoría debe pasar antes de cerrar la épica (ya consta en el cierre) y con qué herramientas, o que pida una propuesta.

*Por qué se pregunta:* La respuesta no contiene información interpretable.

**Respuesta:**

a, se define como "El desarrollador", no como una persona en concreto.
---

## Q-031 · formatos base  *(sub-pregunta de Q-013)*

Dijiste que se definen al menos 3 formatos base con México por defecto. ¿Cuáles son? Propuesta: teléfono de México, RFC y CLABE (los tres mencionados en NMaskedInput). Indica si apruebas esos tres, cuáles cambias, y qué monedas y variante del español usa México por defecto (por ejemplo MXN y es-MX).

*Por qué se pregunta:* Sin los formatos base no se puede redactar el criterio de aceptación de NMaskedInput, NCurrencyInput ni de los textos traducibles.

**Respuesta:**

no, dije que se definían almenos 3 formatos base para TODOS los componentes que mencionaste que tenian este choque por país, osea 3 formatos base que podrían ser Mexico, Estados Unidos y Canadá, no 3 componentes, no, 3 formatos para todos esos
---

## Q-032 · tactil 44px  *(sub-pregunta de Q-014)*

Los 44 px de objetivo táctil, ¿son un mínimo obligatorio de aceptación o una meta de diseño (el ADR 0010 exige 24×24 px como mínimo)? ¿Aplican también al modo compacto en escritorio? ¿«Móvil» incluye Safari en iPhone y Chrome en Android?

*Por qué se pregunta:* El criterio de comportamiento móvil no es comprobable sin un valor táctil único y sin definir qué navegadores cuentan.

**Respuesta:**

creo que ahí nos excedimos, investiga el mínimo móvil y aplicalo como mínimo
---

**DIFERIR LO DEMÁS:** *(déjalo vacío si no aplica)*
