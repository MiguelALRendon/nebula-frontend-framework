# Constitución del proyecto

> Documento rector de Nébula. Gobierna `CLAUDE.md`, los ADR y los planes. Se redactó el 2026-11-28 tras una ronda de decisiones explícitas con el responsable del proyecto. Cualquier cambio a esta constitución requiere aprobación expresa del responsable.

## Propósito

Nébula es un **sistema de diseño** para interfaces SaaS empresariales, publicado como librería Vue 3 en GitHub Packages. Define y entrega el lenguaje visual (neumorfismo, vidrio, geometría orgánica, movimiento SVG), los tokens y los componentes —desde primitivos hasta patrones de alto nivel (tabla, formulario, árbol, carcasa de aplicación)— controlados únicamente por props, slots y servicios.

Este repositorio **no** contiene el framework generador de interfaces por metadatos (estilo XAF). Ese framework vive en otro repositorio y es el **único consumidor directo** de esta librería: genera pantallas a partir de configuración y las compone con los componentes de Nébula. `apps/demo` es una aplicación ficticia que valida el sistema en un caso realista; no es un producto.

Paquetes publicados en GitHub Packages bajo licencia **MIT**:

- `@miguelalrendon/tokens`: tokens CSS y estilos base (claro y oscuro).
- `@miguelalrendon/ui`: componentes, gráficas, servicios y directivas.

El scope es `@miguelalrendon` (el dueño del repositorio en GitHub; ADR 0031). *Acciones pendientes del responsable:* ejecutar el workflow `publish-manual` para la primera publicación y aprobar el entorno `npm-publish`; los pasos exactos están en `docs/to-skills/publicar-con-changesets.md`.

> Enmienda del 2026-12-20, aprobada expresamente por el responsable: la publicación pasa de npm público (scope `@nebulafrw`, ADR 0027) a GitHub Packages (scope `@miguelalrendon`) por la suspensión de la cuenta de npm; ver ADR 0031.

## Core Tenets

1. **`DESIGN.md` es la fuente de verdad visual** y forma parte de la biblia del proyecto. La implementación nunca lo modifica para justificarse. Las ambigüedades se resuelven de forma conservadora y se anotan en `DEMO-NOTES.md`.
2. **Todo cambio al diseño pasa por ADR y luego se refleja en `DESIGN.md`.** Si el sistema necesita algo que `DESIGN.md` no cubre, se escribe un ADR en `docs/adr/`, el responsable lo aprueba y solo entonces se enmienda `DESIGN.md`. Solo el responsable autoriza esas enmiendas.
3. **Variables CSS como única fuente de estilo.** Ningún componente introduce colores, radios, sombras, bordes, gradientes ni animaciones arbitrarios. Si falta algo, se amplía el sistema de forma explícita y reutilizable. Lo verifica el muro `theme-check` del pipeline.
4. **Neumorfismo para lo interactivo, planitud para lo estático, vidrio solo para lo flotante.** Los contenedores ordinarios no llevan relieve; el blur intenso se reserva a elementos flotantes. Luz diagonal desde arriba a la izquierda; radio de referencia de 32 px; cápsulas para texto y círculos para solo icono.
5. **La accesibilidad es criterio de aceptación verificable: WCAG 2.2 nivel AA.** Contraste 4.5:1 en texto y 3:1 en controles, foco visible, teclado completo, etiquetas en controles de solo icono, estados con icono + texto + color, y `prefers-reduced-motion` obligatorio. Ante un conflicto entre un efecto visual y la legibilidad, prevalece la legibilidad.
6. **El movimiento tiene propósito.** Refuerza la respuesta a la interacción, nunca es el único canal de información y se reduce o elimina con movimiento reducido.
7. **Componentes agnósticos del dominio.** La librería no conoce modelos de negocio ni metadatos: todo llega por props, slots o servicios. Un componente generado es idéntico a uno escrito a mano.
8. **Desktop-first con experiencia móvil completa.** Ninguna operación esencial queda oculta en móvil.
9. **Sin imitación.** La identidad es propia; no se copia la de iOS, Linear, Notion, Stripe ni otro producto.

## Decisiones de diseño que amplían `DESIGN.md`

Estas decisiones se formalizaron en ADR y ya están enmendadas en `DESIGN.md` (2026-11-28; los cuatro tonos, el 2026-12-05 con el ADR 0019):

- **Densidad:** además de la densidad cómoda (predeterminada), existe un modo **compacto** controlado por un token (`--density`) que reduce alturas y espaciados en tablas y formularios.
- **Cifras:** importes, cantidades y porcentajes usan números **tabulares** (`font-variant-numeric: tabular-nums`) y se alinean a la derecha en tablas. Enmienda a §2.1.
- **Estados de negocio:** cualquier estado se asigna a uno de cuatro tonos (éxito, información, advertencia, error) y se distingue por icono y texto. La librería no añade colores; cada aplicación define su mapeo.
- **Iconografía:** Lucide es el registro base (trazo 2.5 px). AnimateIcons se integra de forma opcional mediante `registerIcons()` donde aporte animación significativa. La librería no depende de ninguno de forma dura. Matiza §7.1.
- **Excepciones aprobadas a `DESIGN.md`:** widgets reorganizables solo en un modo de edición explícito dentro de un panel de control (ADR 0017, §9.5) y paleta de comandos limitada a navegación y acciones, sin buscar registros (ADR 0018, §9.2).

## Restricciones

**Técnicas**
- Vue 3 + TypeScript + Vite; monorepo con npm workspaces; Node 22.
- Navegadores: **evergreen modernos** (últimas 2 versiones de Chrome, Edge y Safari). Se permiten `backdrop-filter`, container queries, `color-mix()` y `:has()` sin fallbacks complejos. Firefox no se soporta oficialmente (ADR 0030).
  > Enmienda del 2026-12-20, aprobada expresamente por el responsable: se retira Firefox de los navegadores soportados; antes la restricción incluía «Firefox» entre los navegadores evergreen.
- Tipografía: Sora (encabezados), Onest (interfaz), JetBrains Mono (datos técnicos).

**Internacionalización**
- Los textos internos de la librería salen de un diccionario **inyectable**; español por defecto, con inglés incluido. El framework generador aporta los textos de su dominio.

**Dependencias**
- Se permiten bibliotecas externas cuando aportan valor real (editor enriquecido, Gantt, editor de flujos), siempre envueltas y vestidas con los tokens para no importar una identidad visual ajena. Todo vive dentro de `@miguelalrendon/ui` y las piezas pesadas se cargan de forma diferida. Esta política exige que el presupuesto de rendimiento se mida por punto de entrada (ver más abajo).

**API pública y versionado**
- Son API pública sujeta a versionado semántico: props, eventos y slots de componentes; servicios (`notify`, `openMenu`, `theme`…); directivas; y los **nombres** de los tokens CSS. Cambiarlos es un cambio mayor (*major*). Los **valores** de los tokens (colores, sombras) pueden ajustarse en un cambio menor (*minor*).

**Licencia y distribución**
- MIT. Publicación en GitHub Packages (registro `https://npm.pkg.github.com`, repositorio público). Sin secretos ni credenciales en el repositorio.

**Proceso de entrega**
- Commits convencionales y **Changesets**: cada cambio declara su impacto y el changelog se genera automáticamente. La rama `main` está protegida; todo entra por pull request con el pipeline en verde. La publicación en GitHub Packages ocurre desde CI tras aprobación.

## Definición de calidad

Un cambio está terminado cuando:

- El pipeline local pasa: compilación de tipos, `theme-check`, Gherkin y pruebas unitarias, con el e2e solo en Chromium. CI ejecuta además BDD, la mutación y el e2e en WebKit.
- El código nuevo o modificado alcanza **80 % de cobertura** y **60 % de mutación** (la mutación se mide en CI). La línea base actual (≈13 % y ≈17 %) se sube de forma gradual; el bloqueo por umbral se activa cuando la línea base lo permita.
- Todo componente nuevo tiene: pruebas, todos sus estados (reposo, hover, presionado, foco, deshabilitado y carga cuando aplique), versión clara y oscura, modo cómodo y compacto, comportamiento móvil, movimiento reducido y textos traducibles.
- Cumple WCAG 2.2 AA con auditoría automática. La revisión manual con lector de pantalla queda como verificación pendiente que no bloquea la publicación (ADR 0033).
  > Enmienda del 2026-12-24, aprobada expresamente por el responsable: antes la revisión manual con lector de pantalla era requisito previo a cada versión publicada.
- Tiene documentación en el catálogo (**Histoire**) con cada estado en claro y oscuro, y **pruebas de capturas visuales** (Playwright) que fallan si el componente cambia sin aprobación.
- Respeta el **presupuesto de rendimiento**, medido en CI por punto de entrada (importación por componente): objetivo de referencia JS ≤ 60 kB gzip y CSS ≤ 10 kB gzip para la base, bibliotecas pesadas cargadas de forma diferida, y 60 fps en las interacciones comunes en un equipo de gama media. Los valores exactos se calibran con una línea base y se registran en ADR.
- Una pantalla cumple el sistema según los criterios de aceptación visual de `DESIGN.md` §18.

## Alcance de la v1

> Enmienda del 2026-12-18, aprobada expresamente por el responsable: «Impresión y PDF» sale de «Fuera de alcance» y la vista de impresión y el visor de documentos PDF entran en el alcance de la v1 (US-047 y US-065 de los requisitos).

**Dentro:** tokens y estilos; primitivos (botones, campos, selectores, fecha, interruptores, etiquetas, avatares, indicadores, esqueletos, isotipo); flotantes (menús de vidrio, tooltips, notificaciones, modales, cajones, barras flotantes); patrones de alto nivel (tabla genérica, tabla dinámica y virtualizada, árbol, formulario declarativo por props, rejilla de renglones editable, constructor de consultas, carcasa con sidebar y pestañas); gráficas; planeación (Gantt, agenda de recursos, organigramas); editor de texto enriquecido y editor de flujos; vista de impresión (hoja de estilo de impresión que fuerza el tema claro) y visor de documentos PDF; modo compacto; i18n inyectable; catálogo y regresión visual.

**Con excepción aprobada por ADR:** tablero de widgets (modo de edición acotado, ADR 0017) y paleta de comandos (navegación y acciones, ADR 0018).

## Fuera de alcance

- Escritura de derecha a izquierda (RTL).
- El motor de generación de interfaces por metadatos: pertenece a otro repositorio.
- Backend, autenticación real o lógica de negocio dentro de la librería.
- Efectos de cristal líquido o distorsiones costosas.
- Reproducir la identidad visual de otro producto.
