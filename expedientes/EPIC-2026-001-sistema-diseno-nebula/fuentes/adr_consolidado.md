# ADR 0001 a 0018 (copia consolidada, 2026-12-02)


<!-- origen: docs/adr/0001-design-md-fuente-de-verdad.md -->

---
status: accepted
date: 2026-11-28
deciders: [Responsable del proyecto]
---

# 0001. DESIGN.md es la fuente de verdad visual y cambia solo por ADR

## Context and Problem Statement

Nébula nació de un documento de diseño (`DESIGN.md`) y la implementación necesita tomar decisiones que ese documento no cubre (densidad, cifras, estados de negocio). Sin una regla de gobierno, la implementación tendería a modificar el documento para justificarse, o a divergir de él en silencio.

## Considered Options

- DESIGN.md intacto y ampliaciones solo en ADR (el documento queda congelado)
- Editar DESIGN.md directamente, con git como único registro
- ADR primero y, tras aprobación del responsable, enmienda de DESIGN.md

## Decision Outcome

Elegida: **ADR primero y enmienda posterior**, porque deja el porqué de cada cambio registrado y mantiene `DESIGN.md` como documento vivo y único de referencia visual.

Reglas:
1. La implementación nunca modifica `DESIGN.md` para justificarse.
2. Una necesidad no cubierta se documenta en un ADR (`proposed`).
3. Solo el responsable aprueba el ADR (`accepted`) y autoriza la enmienda de `DESIGN.md`.
4. Las ambigüedades menores se resuelven de forma conservadora y se anotan en `DEMO-NOTES.md`.

### Consequences

- Positiva: trazabilidad completa de cada decisión de diseño; `DESIGN.md` no se contamina con decisiones improvisadas.
- Negativa: añade un paso formal antes de implementar algo no previsto.
- Neutral: los ADR `accepted` son inmutables; un cambio posterior se registra con un ADR que lo sustituye (`superseded-by`).

## More Information

Constitución, Core Tenets 1 y 2 (`docs/constitution.md`).

<!-- origen: docs/adr/0002-alcance-del-repositorio.md -->

---
status: accepted
date: 2026-11-28
deciders: [Responsable del proyecto]
---

# 0002. El repositorio es solo el sistema de diseño; el framework generador vive aparte

## Context and Problem Statement

El proyecto nació como visión de un framework SaaS que genera interfaces desde metadatos (estilo XAF). Hay que decidir qué construye este repositorio y qué construye el framework generador, porque de eso depende la forma de la API, el nombre de los paquetes y el ritmo de publicación.

## Considered Options

- Este repo contiene el sistema de diseño y el motor generador
- Este repo contiene solo primitivos; tablas, formularios y carcasa los construye el generador
- Este repo contiene el sistema de diseño completo (primitivos y patrones de alto nivel genéricos); el generador vive en otro repositorio y los alimenta con configuración

## Decision Outcome

Elegida: **sistema de diseño completo y genérico aquí; generador en otro repositorio**, porque los patrones visuales (tabla, formulario, árbol, carcasa) forman parte de la identidad y deben ser idénticos con o sin generación, y porque el generador es el único consumidor directo y puede evolucionar a su propio ritmo.

Criterio de pertenencia: un componente vive aquí si se controla solo por props, slots y servicios y no conoce metadatos ni modelos de negocio.

### Consequences

- Positiva: la identidad visual queda en un solo lugar; la API se mantiene agnóstica del dominio.
- Negativa: los patrones de alto nivel (tabla, formulario) deben diseñarse para ser alimentados por configuración externa sin conocerla.
- Neutral: `apps/demo` permanece como aplicación ficticia de validación, nunca como producto.

## More Information

Constitución, Propósito y Core Tenet 7. Relacionado: ADR 0003, ADR 0009.

<!-- origen: docs/adr/0003-monorepo-paquetes-licencia-npm.md -->

---
status: accepted
date: 2026-11-28
deciders: [Responsable del proyecto]
---

# 0003. Monorepo con tokens y ui separados, licencia MIT y publicación en npm público

## Context and Problem Statement

La librería debe consumirse desde otro repositorio y publicarse. Hay que fijar la estructura de paquetes, la licencia y el canal de distribución.

## Considered Options

- Un único paquete con CSS y componentes
- Monorepo con `@nebula/tokens` (CSS) y `@nebula/ui` (componentes), más la demo como app
- Dependencia por git o enlace local, sin registro

## Decision Outcome

Elegida: **monorepo con npm workspaces y dos paquetes publicables**, licencia **MIT**, publicado en el **registro npm público**.

- `@nebula/tokens`: tokens, estilos base, fuentes.
- `@nebula/ui`: componentes, gráficas, servicios, directivas; construido con Vite en modo librería, `vue` y `lucide-vue-next` como externos.
- `apps/demo`: aplicación de validación, no publicable.

Separar tokens permite que otros consumidores usen solo el lenguaje visual.

### Consequences

- Positiva: tokens reutilizables sin Vue; versionado independiente de cada paquete; adopción abierta.
- Negativa: un nombre de scope npm propio es obligatorio y puede estar ocupado.
- Neutral: la demo puede consumir el código fuente o el paquete construido (`NEBULA_DIST=1`) para validar el empaquetado.

## More Information

Acción pendiente del responsable: comprobar y reservar el scope `@nebula` en npm. Si está ocupado se elegirá otro nombre mediante un ADR que sustituya a este antes de la primera publicación. Ver también ADR 0015 (publicación).

<!-- origen: docs/adr/0004-modo-de-densidad-compacto.md -->

---
status: accepted
date: 2026-11-28
deciders: [Responsable del proyecto]
---

# 0004. Modo de densidad compacto además del cómodo

## Context and Problem Statement

`DESIGN.md` §2.1 fija una densidad cómoda. Las aplicaciones empresariales con tablas y formularios extensos necesitan ver más información por pantalla sin sacrificar la identidad visual.

## Considered Options

- Solo cómodo (fiel al documento)
- Cómodo y compacto mediante un token de densidad
- Compacto solo en tablas

## Decision Outcome

Elegida: **cómodo por defecto + compacto** controlado por un token `--density` (valores `comfortable` y `compact`) aplicado a alturas de control, espaciados y filas de tabla.

- El radio de 32 px y la jerarquía visual no cambian; en compacto los radios se reducen proporcionalmente solo cuando el tamaño no permite el valor de referencia (regla ya existente en §4).
- Los objetivos táctiles mantienen un mínimo de 44 px en móvil, también en compacto.

### Consequences

- Positiva: una sola librería sirve a pantallas de lectura y de trabajo intensivo.
- Negativa: duplica los estados a probar (cómodo y compacto) en cada componente.
- Neutral: la densidad es una propiedad de la aplicación, no del componente individual.

## Enmienda propuesta a DESIGN.md

Añadir en §2.1 (Reglas tipográficas) o en una nueva §2.2:

> **Densidad.** La densidad predeterminada es cómoda. Existe un modo compacto, activado por el token `--density`, que reduce alturas de control, espaciados y filas de tabla. Los objetivos táctiles en móvil conservan un mínimo de 44 px.

Estado de la enmienda: **aplicada a `DESIGN.md` el 2026-11-28, aprobada por el responsable**.

## More Information

Constitución, sección «Decisiones de diseño que amplían DESIGN.md». Implementación pendiente de plan.

<!-- origen: docs/adr/0005-cifras-tabulares.md -->

---
status: accepted
date: 2026-11-28
deciders: [Responsable del proyecto]
---

# 0005. Cifras tabulares y alineadas a la derecha

## Context and Problem Statement

`DESIGN.md` §2.1 indica «no se establece por ahora un tratamiento especial para números». En tablas con importes, cantidades y porcentajes, las cifras con anchos variables impiden comparar columnas.

## Considered Options

- Sin tratamiento (Onest normal)
- Cifras tabulares (`tabular-nums`) y alineación a la derecha
- Familia monoespaciada para las cifras

## Decision Outcome

Elegida: **números tabulares y alineados a la derecha**, porque conservan la coherencia tipográfica con Onest y resuelven la alineación.

Reglas: `font-variant-numeric: tabular-nums` en celdas numéricas; alineación a la derecha en columnas de cifras; los negativos llevan signo explícito y pueden reforzarse con tono semántico, nunca solo con color; las unidades y monedas se muestran de forma consistente.

### Consequences

- Positiva: columnas de importes legibles sin cambiar de familia tipográfica.
- Negativa: Onest debe soportar la característica `tnum`; si no, se requiere un respaldo.
- Neutral: afecta solo a datos numéricos en tablas, totales y KPI.

## Enmienda propuesta a DESIGN.md

Sustituir en §2.1 la línea «No se establece por ahora un tratamiento especial para números» por:

> Las cifras en tablas, totales e indicadores usan números tabulares y se alinean a la derecha; los negativos llevan signo explícito y el color nunca es el único canal.

Estado de la enmienda: **aplicada a `DESIGN.md` el 2026-11-28, aprobada por el responsable**.

## More Information

Verificar el soporte de `tnum` en la variante de Onest empaquetada antes de implementar.

<!-- origen: docs/adr/0006-estados-de-negocio-sobre-cinco-tonos.md -->

---
status: accepted
date: 2026-11-28
deciders: [Responsable del proyecto]
---

# 0006. Los estados de negocio se mapean a los cinco tonos existentes

## Context and Problem Statement

Un ERP maneja decenas de estados de documento (borrador, aprobado, pagado, vencido, anulado…). `DESIGN.md` §3.4 define cuatro estados semánticos y §3.3 prohíbe un segundo acento que compita; no hay una regla para representar más estados.

## Considered Options

- Mapear cada estado a uno de los cinco tonos (éxito, información, advertencia, error, neutro) con icono y texto
- Añadir una paleta categórica de ~8 tonos
- Color libre por estado definido por cada aplicación

## Decision Outcome

Elegida: **mapeo a cinco tonos + icono + texto**, porque respeta la regla de no depender solo del color y evita introducir colores fuera del sistema.

La librería ofrece el tono y el icono; **cada aplicación define el mapeo** estado→tono. El texto del estado es siempre obligatorio.

### Consequences

- Positiva: ningún color nuevo; contraste ya validado en los tonos existentes.
- Negativa: estados distintos con el mismo tono se distinguen solo por icono y texto, lo que obliga a elegir iconos con criterio.
- Neutral: una paleta categórica podría añadirse en el futuro mediante un ADR nuevo si surge una necesidad real.

## Enmienda propuesta a DESIGN.md

Añadir en §3.4 (Colores semánticos):

> Los estados de negocio de una aplicación se asignan a uno de los cinco tonos (éxito, información, advertencia, error, neutro) y se distinguen por icono y texto. El sistema no añade colores de estado.

Estado de la enmienda: **aplicada a `DESIGN.md` el 2026-11-28, aprobada por el responsable**.

## More Information

Relacionado: ADR 0010 (accesibilidad).

<!-- origen: docs/adr/0007-iconografia-lucide-base-animateicons-opcional.md -->

---
status: accepted
date: 2026-11-28
deciders: [Responsable del proyecto]
---

# 0007. Lucide como registro base y AnimateIcons como integración opcional

## Context and Problem Statement

`DESIGN.md` §7.1 establece AnimateIcons como fuente principal y Lucide como alternativa. En la implementación actual AnimateIcons no estuvo disponible como recurso y se usó Lucide. Hay que fijar una política estable.

## Considered Options

- Migrar a AnimateIcons como fuente principal
- Lucide como base y AnimateIcons opcional mediante un registro de iconos extensible
- Solo Lucide

## Decision Outcome

Elegida: **Lucide como registro base (trazo 2.5 px) y AnimateIcons como integración opcional** mediante `registerIcons()`, porque la librería no queda atada a un recurso externo que puede no estar disponible y aun así permite animación significativa donde aporte.

`NIcon` acepta cualquier nombre registrado. Dash/stroke animation sigue reservado a cargas e indicadores de actividad.

### Consequences

- Positiva: sin dependencia dura de un recurso externo; ruta clara hacia iconos animados.
- Negativa: la librería base no trae los iconos animados de AnimateIcons por defecto.
- Neutral: los iconos «rellenos» se logran hoy con un relleno translúcido del color actual.

## Enmienda propuesta a DESIGN.md

Matizar §7.1:

> La librería base usa Lucide (trazo 2.5 px). AnimateIcons se integra de forma opcional mediante el registro de iconos cuando aporte animación significativa.

Estado de la enmienda: **aplicada a `DESIGN.md` el 2026-11-28, aprobada por el responsable**.

## More Information

Pendiente: comprobar licencia y disponibilidad del recurso de AnimateIcons antes de publicarlo como integración oficial.

<!-- origen: docs/adr/0008-internacionalizacion-inyectable.md -->

---
status: accepted
date: 2026-11-28
deciders: [Responsable del proyecto]
---

# 0008. Textos de la librería mediante diccionario inyectable

## Context and Problem Statement

Los componentes contienen textos propios (etiquetas del selector de fecha, mensajes del selector de objetos, textos accesibles) escritos hoy en español de forma fija. El framework generador y sus aplicaciones necesitan otros idiomas y textos de dominio.

## Considered Options

- Solo español
- Diccionario inyectable con español por defecto e inglés incluido
- Sin textos en la librería (todo por props)

## Decision Outcome

Elegida: **diccionario inyectable**, español por defecto e inglés incluido. El consumidor puede sustituir o ampliar el diccionario; el framework generador aporta los textos de su dominio.

Alcance: textos internos, etiquetas accesibles, nombres de meses y días y formatos de fecha derivados de la configuración regional. RTL queda fuera de la v1.

### Consequences

- Positiva: internacionalización sin acoplarse a una librería concreta.
- Negativa: cada componente nuevo debe declarar sus claves de texto y su traducción.
- Neutral: el idioma elegido también gobierna el formato de fechas y números de los componentes.

## More Information

Constitución, Restricciones. Fuera de alcance: escritura derecha-izquierda.

<!-- origen: docs/adr/0009-api-publica-y-versionado-semantico.md -->

---
status: accepted
date: 2026-11-28
deciders: [Responsable del proyecto]
---

# 0009. API pública y versionado semántico

## Context and Problem Statement

La librería se publica en npm abierto y su consumidor principal es otro repositorio. Cambiar un nombre o una propiedad sin un contrato claro rompería al framework generador y a terceros.

## Considered Options

- Solo componentes y servicios son API pública
- Props, eventos, slots, servicios, directivas y nombres de tokens CSS son API pública
- Todo, incluidos los valores de los tokens

## Decision Outcome

Elegida: **props, eventos, slots, servicios, directivas y nombres de tokens CSS** son API pública sujeta a versionado semántico.

- Renombrar o eliminar cualquiera de ellos es un cambio mayor (*major*).
- Añadir componentes, props opcionales o tokens es menor (*minor*).
- Los **valores** de los tokens (colores, sombras, duraciones) pueden ajustarse en un menor o parche, porque el diseño evoluciona, salvo que rompan la accesibilidad o la geometría descrita en `DESIGN.md`.
- Antes de la 1.0.0 (`0.x`) los cambios incompatibles se admiten en versiones menores, con aviso en el changelog.

### Consequences

- Positiva: contrato claro para el generador y terceros; el diseño puede afinarse sin romper.
- Negativa: obliga a una disciplina de nombres y a deprecar antes de eliminar.
- Neutral: la clasificación de cada cambio la declara el autor mediante Changesets (ADR 0015).

## More Information

Relacionado: ADR 0015.

<!-- origen: docs/adr/0010-accesibilidad-wcag-22-aa.md -->

---
status: accepted
date: 2026-11-28
deciders: [Responsable del proyecto]
---

# 0010. La accesibilidad se verifica contra WCAG 2.2 nivel AA

## Context and Problem Statement

`DESIGN.md` §13 declara la accesibilidad obligatoria pero no fija un estándar contra el cual medirla. El neumorfismo y el vidrio son técnicas con riesgo conocido de bajo contraste, por lo que hace falta un criterio objetivo.

## Considered Options

- WCAG 2.2 AA
- WCAG 2.2 AAA donde sea posible
- Buenas prácticas sin nivel formal

## Decision Outcome

Elegida: **WCAG 2.2 nivel AA** como criterio de aceptación verificable.

Reglas concretas: contraste 4.5:1 en texto y 3:1 en controles e iconos; foco visible; teclado completo; objetivos táctiles de al menos 24×24 px (44 px en móvil como objetivo de diseño); etiquetas accesibles en controles de solo icono; estados con icono + texto + color; `prefers-reduced-motion` respetado. Ante un conflicto entre un efecto visual y la legibilidad, prevalece la legibilidad (`DESIGN.md` §1.1).

Verificación: auditoría automática en CI más revisión manual con lector de pantalla antes de cada versión publicada.

### Consequences

- Positiva: criterio medible y auditable; protege contra la deriva estética.
- Negativa: puede obligar a ajustar sombras y opacidades del vidrio en el tema claro.
- Neutral: AAA queda como aspiración en textos largos, no como requisito.

## More Information

Hoy no se ha ejecutado una auditoría formal: es una deuda registrada en `DEMO-NOTES.md`.

<!-- origen: docs/adr/0011-navegadores-evergreen.md -->

---
status: accepted
date: 2026-11-28
deciders: [Responsable del proyecto]
---

# 0011. Soporte de navegadores evergreen modernos

## Context and Problem Statement

La identidad usa `backdrop-filter`, container queries, `color-mix()`, `:has()` y propiedades modernas de CSS. Cuanto más antiguo sea el navegador soportado, más fallbacks costosos hay que mantener, y `DESIGN.md` §6.3 ya indica degradar el efecto antes que la legibilidad.

## Considered Options

- Últimas 2 versiones de Chrome, Edge, Firefox y Safari
- Lo anterior más Safari/iOS 15
- Navegadores corporativos de 4-5 años

## Decision Outcome

Elegida: **últimas 2 versiones de Chrome, Edge, Firefox y Safari** (aproximadamente 2023 en adelante).

Si `backdrop-filter` no está disponible o el dispositivo no sostiene el efecto, el vidrio degrada a un fondo semitransparente más opaco (legibilidad primero).

### Consequences

- Positiva: CSS moderno sin fallbacks complejos; menos código y menos pruebas.
- Negativa: se excluyen navegadores corporativos antiguos.
- Neutral: se evaluará la compatibilidad con un linter de navegadores en CI.

## More Information

Constitución, Restricciones.

<!-- origen: docs/adr/0012-umbrales-de-calidad-y-pipeline.md -->

---
status: accepted
date: 2026-11-28
deciders: [Responsable del proyecto]
---

# 0012. Umbrales de calidad y pipeline local de BossDream

## Context and Problem Statement

El proyecto usa BossDream con un pipeline local (compilación de tipos, `theme-check`, Gherkin, pruebas unitarias, mutación) y BDD en CI. Hay que fijar cuánta cobertura y mutación se exige para que el pipeline no sea decorativo ni paralice el avance.

## Considered Options

- Cobertura 80 % y mutación 60 % sobre el código cambiado
- Cobertura 90 % y mutación 75 %
- Solo línea base, sin bloqueo

## Decision Outcome

Elegida: **80 % de cobertura y 60 % de mutación sobre el código nuevo o modificado**. La línea base actual (≈13 % de cobertura y ≈17 % de mutación sobre `stores` y `utils`) se eleva de forma gradual y el bloqueo (`break`) de Stryker se activa cuando la línea base lo permita.

El pipeline local es: `build` (`npm run typecheck`), `theme-check` (muro de estilos sobre `packages/tokens/css`), `gherkin`, `unit` (Vitest) y `mutation` (Stryker); `bdd` (cucumber-js) corre en CI. La etapa `format` permanece desactivada hasta adoptar Prettier.

### Consequences

- Positiva: exigencia proporcional a lo que se toca, sin congelar el avance.
- Negativa: mientras la línea base sea baja, los umbrales son una meta y no un bloqueo efectivo para código antiguo.
- Neutral: los componentes puramente visuales se complementan con capturas (ADR 0013), no solo con pruebas unitarias.

## More Information

Archivos: `bossdream.json`, `pipeline.json`, `stryker-config.json`, `packages/ui/vitest.config.ts`.

<!-- origen: docs/adr/0013-catalogo-histoire-y-regresion-visual.md -->

---
status: accepted
date: 2026-11-28
deciders: [Responsable del proyecto]
---

# 0013. Catálogo con Histoire y pruebas de capturas visuales

## Context and Problem Statement

Una librería visual puede cambiar de aspecto por accidente (una sombra, un radio, una variable) sin que fallen las pruebas unitarias. Además, los consumidores necesitan documentación viva de cada componente y estado.

## Considered Options

- Histoire más capturas visuales con Playwright
- Solo la vista «Catálogo visual» de la demo
- Storybook más capturas

## Decision Outcome

Elegida: **Histoire (catálogo) + pruebas de capturas con Playwright**.

- Cada componente documenta todos sus estados en claro y oscuro, cómodo y compacto, y movimiento reducido.
- Las capturas de referencia se versionan; un cambio visual sin aprobación hace fallar el pipeline.
- La vista «Catálogo visual» de `apps/demo` se sustituye gradualmente por Histoire y permanece como demostración integrada.

### Consequences

- Positiva: los cambios visuales son siempre intencionales y revisables.
- Negativa: las capturas dependen del renderizado del navegador y requieren un entorno fijo en CI.
- Neutral: Histoire se elige por su integración nativa con Vue y Vite y su menor peso que Storybook.

## More Information

Dependencias nuevas: `histoire`, `@playwright/test`. Requieren plan antes de instalarse.

<!-- origen: docs/adr/0014-rendimiento-y-dependencias-externas.md -->

---
status: accepted
date: 2026-11-28
deciders: [Responsable del proyecto]
---

# 0014. Presupuesto de rendimiento y política de dependencias externas

## Context and Problem Statement

La v1 incluye piezas que normalmente requieren bibliotecas pesadas (editor de texto enriquecido, Gantt, editor de flujos) y `DESIGN.md` §14 pide proteger el rendimiento. Se decidió además mantener todo dentro de `@nebula/ui`, lo que podría inflar el peso para todos los consumidores.

## Considered Options

- Paquetes opcionales separados con carga diferida
- Todo en `@nebula/ui`, con importación por componente y carga diferida de lo pesado
- Construir todo desde cero

## Decision Outcome

Elegida: **todo dentro de `@nebula/ui`**, con estas reglas para que el peso no crezca para quien no lo usa:

1. Importación por componente (árbol de dependencias sacudible) y exportaciones sin efectos secundarios, salvo CSS.
2. Las bibliotecas pesadas se cargan **de forma diferida** (`import()`) solo al montar el componente que las necesita.
3. Cada biblioteca externa se **envuelve y se viste con los tokens** de Nébula para no importar una identidad visual ajena.
4. El presupuesto se **mide por punto de entrada**, no sobre el paquete completo. Valores de referencia: base JS ≤ 60 kB gzip y CSS ≤ 10 kB gzip; piezas pesadas con presupuesto propio. Se calibran con una línea base y se fijan en CI.
5. Fluidez: 60 fps en las interacciones comunes en un equipo de gama media; el blur se limita a elementos flotantes.

Una biblioteca nueva requiere un ADR corto con alternativa, peso y licencia.

### Consequences

- Positiva: un solo paquete para el consumidor y peso controlado por punto de entrada.
- Negativa: el paquete publicado crece y su instalación es mayor aunque no se use todo.
- Neutral: si el peso total del paquete se vuelve un problema, un ADR posterior puede separar piezas pesadas sin romper las importaciones públicas.

## More Information

El CSS de la librería base mide hoy ≈ 30 kB (6 kB gzip) y el JS ≈ 54 kB (15 kB gzip), antes de incluir Gantt o editores.

<!-- origen: docs/adr/0015-proceso-de-entrega-changesets.md -->

---
status: accepted
date: 2026-11-28
deciders: [Responsable del proyecto]
---

# 0015. Entrega con commits convencionales, Changesets y publicación desde CI

## Context and Problem Statement

Con publicación abierta en npm y un consumidor externo, las versiones deben generarse de forma reproducible y con changelog fiable.

## Considered Options

- Commits convencionales + Changesets con publicación desde CI
- Publicación manual con `npm publish`
- Trunk-based sin pull requests

## Decision Outcome

Elegida: **commits convencionales, Changesets y publicación desde CI tras aprobación**.

- La rama `main` está protegida; todo cambio entra por pull request con el pipeline en verde.
- Cada cambio relevante incluye un *changeset* que declara el tipo de versión (patch/minor/major) por paquete.
- Una acción de CI genera el changelog y publica en npm tras la aprobación del responsable.
- Los mensajes de commit siguen la convención (`feat`, `fix`, `chore`, `docs`…).

### Consequences

- Positiva: versionado y changelog automáticos y auditables.
- Negativa: añade herramientas y un flujo de revisión para un equipo pequeño.
- Neutral: los paquetes `@nebula/tokens` y `@nebula/ui` se versionan de forma independiente.

## More Information

Pendiente: reservar el scope npm (ADR 0003), configurar `@changesets/cli` y proteger `main`. Requieren plan.

<!-- origen: docs/adr/0016-calibracion-de-valores-pendientes.md -->

---
status: accepted
date: 2026-11-28
deciders: [Responsable del proyecto]
---

# 0016. Calibración inicial de los valores pendientes de DESIGN.md §17

## Context and Problem Statement

`DESIGN.md` §17 deja sin definir valores concretos (tonos, escala tipográfica, sombras, blur, curvas, puntos de quiebre). La demo necesitó fijarlos para funcionar. Este ADR los registra como **valores iniciales** para que sean trazables y ajustables.

## Considered Options

- Dejar los valores solo en el código
- Registrarlos en un ADR como valores iniciales ajustables

## Decision Outcome

Elegida: **registrar los valores iniciales** vigentes en `packages/tokens/css/tokens.css`:

- **Jade:** se deriva de un único matiz `--hue: 158`; la muestra `#80C9B1` es solo referencia. El secundario es la misma tonalidad más oscura (`--s-600` a `--s-800`). El color principal es personalizable; el secundario no.
- **Semánticos:** éxito 150°, información 214°, advertencia 36°, error 6°, con variantes de fondo, texto, icono y énfasis por tema.
- **Tipografía:** monoespaciada JetBrains Mono; escala 12, 13, 15, 17, 22, 28 y 36 px; Sora solo en encabezados y cifras destacadas.
- **Profundidad:** sombras neumórficas con par claro/oscuro y sombra definida (`--elev-1`, `--elev-2`, `--inset`), sombra perimetral en tarjetas, y sombras de flotante y modal.
- **Vidrio:** blur 26 px (claro) y 30 px (oscuro); 10 px en el fondo del modal.
- **Movimiento:** 100-150 ms en interfaz; 260-560 ms en orgánico; curvas `--ease-spring`, `--ease-out`, `--ease-soft`.
- **Puntos de quiebre:** móvil ≤ 720 px, tableta ≤ 1100 px.
- **Tabla y lista:** paginación simple (5/8/12), selección múltiple con barra flotante, constructor de consultas con condiciones Y/O (interpretación conservadora, no decisión visual aprobada).

### Consequences

- Positiva: valores trazables y revisables; no se presentan como definitivos.
- Negativa: pueden cambiar con la auditoría de contraste (ADR 0010).
- Neutral: los valores son ajustables en versiones menores (ADR 0009).

## More Information

Detalle y supuestos: `DEMO-NOTES.md`. Los HEX definitivos requieren una auditoría de contraste previa.

<!-- origen: docs/adr/0017-tablero-de-widgets-arrastrables.md -->

---
status: accepted
date: 2026-11-28
deciders: [Responsable del proyecto]
---

# 0017. Tablero de widgets arrastrables dentro de un modo de edición acotado

## Context and Problem Statement

La v1 incluye un tablero de widgets reorganizable para paneles de control. `DESIGN.md` §9.5 establece que, fuera de las ventanas flotantes, la disposición de la aplicación es estática y estructurada, y que no se permite mover libremente los paneles principales. Hay una tensión directa.

## Considered Options

- No construirlo
- Construirlo con arrastre libre en toda la aplicación
- Construirlo solo dentro de un panel de control, en un **modo de edición explícito**, con rejilla y sin afectar la carcasa

## Decision Outcome

Elegida: **tercera opción**. El arrastre y el redimensionado de widgets solo existen dentro del área de un panel de control, tras activar un modo de edición explícito («Editar disposición»), con ajuste a rejilla y un solo gesto de confirmación o cancelación. La carcasa (sidebar, barra superior, pestañas) y las demás vistas permanecen estáticas.

Teclado: cada widget se mueve y redimensiona con teclado en el modo de edición (requisito WCAG 2.2, arrastre con alternativa).

### Consequences

- Positiva: cubre una necesidad real de personalización sin romper la estructura general.
- Negativa: requiere enmendar `DESIGN.md` §9.5 y diseñar un modo de edición con accesibilidad completa.
- Neutral: se construye con un plan aprobado.

## Enmienda propuesta a DESIGN.md

Añadir a §9.5:

> Excepción: dentro de un panel de control, los widgets pueden reorganizarse y redimensionarse únicamente en un modo de edición explícito, con ajuste a rejilla y alternativa por teclado. La carcasa y las demás vistas permanecen estáticas.

Estado de la enmienda: **aplicada a `DESIGN.md` el 2026-11-28, aprobada por el responsable**.

## More Information

Estado: **aceptado el 2026-11-28 por el responsable; aún sin plan de implementación.** Relacionado: ADR 0001, ADR 0010.

<!-- origen: docs/adr/0018-paleta-de-comandos.md -->

---
status: accepted
date: 2026-11-28
deciders: [Responsable del proyecto]
---

# 0018. Paleta de comandos limitada a módulos y acciones

## Context and Problem Statement

La v1 incluye una paleta de comandos. `DESIGN.md` §9.2 indica que el sidebar tiene búsqueda propia de módulos y que no se requiere una búsqueda global de toda la aplicación. No lo prohíbe, pero define la intención: no construir un buscador universal.

## Considered Options

- No construirla
- Paleta que busca módulos, acciones y registros de toda la aplicación
- Paleta limitada a **navegación y acciones**, sin búsqueda de registros

## Decision Outcome

Elegida: **tercera opción**. La paleta se abre con un atajo de teclado como superficie de vidrio de nivel 3, escala desde el punto de interacción y muestra módulos (los mismos del sidebar) y acciones registradas por la aplicación. **No busca registros de negocio**; esa búsqueda es contextual a cada lista. Es totalmente utilizable con teclado y se anuncia a tecnologías de apoyo.

### Consequences

- Positiva: acelera el trabajo con teclado sin convertirse en el buscador global que el documento evita.
- Negativa: puede percibirse como incompleta si los usuarios esperan encontrar registros.
- Neutral: se construye con un plan aprobado.

## Enmienda propuesta a DESIGN.md

Añadir a §9.2:

> Puede existir una paleta de comandos de navegación y acciones, accesible por teclado. No sustituye a la búsqueda contextual de cada lista ni busca registros de negocio.

Estado de la enmienda: **aplicada a `DESIGN.md` el 2026-11-28, aprobada por el responsable**.

## More Information

Estado: **aceptado el 2026-11-28 por el responsable; aún sin plan de implementación.** Relacionado: ADR 0001, ADR 0010.
