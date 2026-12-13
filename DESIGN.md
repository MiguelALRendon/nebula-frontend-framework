# DESIGN.md — Sistema de diseño del framework

> **Estado:** especificación visual inicial consolidada  
> **Plataforma:** SaaS web  
> **Framework:** Vue  
> **Estrategia:** Desktop-first con adaptación móvil completa  
> **Estilos:** variables CSS como fuente de verdad

Este documento define el lenguaje visual, los principios de interacción, la arquitectura de superficies y los patrones de interfaz del framework. Su objetivo es que las interfaces generadas automáticamente compartan una identidad coherente sin que cada pantalla requiera decisiones visuales nuevas.

Las decisiones aprobadas se consideran reglas. Los valores que aún no tienen una definición exacta se identifican como **pendientes de calibración**; no deben sustituirse por valores arbitrarios ni por estilos improvisados.

---

## 1. Identidad y dirección visual

La identidad combina cuatro influencias en un lenguaje propio:

1. **Neumorfismo** como tratamiento principal de los componentes interactivos.
2. **Glassmorphism** como tratamiento secundario para superficies flotantes y contextuales.
3. **Geometría orgánica** con radios exageradamente redondeados, inspirada en la comodidad visual de interfaces como iOS, sin reproducir su identidad.
4. **Movimiento SVG** como parte del lenguaje de interacción, con elasticidad y transformaciones orgánicas.

La interfaz debe transmitir comodidad desde el primer contacto y tener personalidad. Esa personalidad no debe impedir que el usuario localice rápidamente la información ni convertir las pantallas de trabajo en composiciones decorativas.

### 1.1 Principios rectores

- Originalidad antes que imitación de un sistema operativo o producto existente.
- La forma y la profundidad comunican interactividad.
- Los elementos interactivos pueden elevarse o hundirse; los contenedores ordinarios permanecen planos.
- El vidrio se reserva para elementos flotantes o contextuales.
- El movimiento debe reforzar la interacción, no distraer ni ejecutarse sin propósito.
- La legibilidad y la accesibilidad prevalecen sobre cualquier efecto visual.
- Los componentes generados deben respetar los mismos tokens y patrones que los componentes escritos manualmente.
- No introducir colores, bordes, efectos o componentes que no estén definidos en este sistema.

## 2. Tipografía

Se utilizarán familias distintas para encabezados, interfaz y datos técnicos.

| Uso | Familia | Regla |
|---|---|---|
| Encabezados | **Sora** | Personalidad geométrica y futurista; jerarquías marcadas. |
| Interfaz | **Onest** | Fuente principal para formularios, tablas, navegación y controles. |
| Datos técnicos | **Familia monoespaciada por seleccionar** | Identificadores, registros, valores técnicos y fragmentos de código. |

### 2.1 Reglas tipográficas

- La densidad general será **cómoda**, con espacios generosos y lectura descansada.
- Los encabezados tendrán presencia y jerarquía clara.
- El texto de interfaz debe permanecer totalmente legible; no aplicar tratamientos futuristas que reduzcan claridad.
- Las cifras en tablas, totales e indicadores usan números tabulares y se alinean a la derecha; los negativos llevan signo explícito y el color nunca es el único canal (ADR 0005).
- **Densidad.** La densidad predeterminada es cómoda. Existe un modo compacto, activado por el token `--density`, que reduce alturas de control, espaciados y filas de tabla. Todo objetivo táctil mide al menos 24×24 px CSS, salvo la excepción por espaciado de WCAG 2.2, criterio 2.5.8 (ADR 0019).
- No usar Sora indiscriminadamente en controles densos: Onest es la familia funcional de la aplicación.
- La familia monoespaciada queda pendiente de selección; no asumir una fuente concreta.

## 3. Sistema cromático

### 3.1 Filosofía

La composición cromática sigue una proporción orientativa **60/30/10**:

- 60 %: superficies y fondos principales.
- 30 %: superficies secundarias, contenedores y variaciones neutras.
- 10 %: acentos y énfasis cromáticos.

La proporción es una guía de composición, no una obligación matemática por pantalla.

### 3.2 Paleta base aprobada

| Token conceptual | Decisión |
|---|---|
| Principal | Jade pastel, intensidad suave. |
| Secundario | Variante más oscura derivada del principal. |
| Fondo claro | `#F5F5F5`. |
| Neutros | Grises neutros, sin dominante cálida ni fría. |
| Texto principal | Negro grafito. |
| Acento | Reservado para información relevante que no corresponda a un estado semántico. |

La muestra `#80C9B1` se utilizó como referencia visual del jade, **no como valor HEX definitivo**. Los tonos finales y sus escalas deben calibrarse en implementación y validarse por contraste antes de fijarse como tokens.

### 3.3 Personalización del tema

- El color principal será personalizable.
- El color secundario no será configurable de forma independiente: se derivará como una versión más oscura del principal.
- El tema predeterminado utilizará jade pastel.
- La derivación debe generar variaciones de luminosidad suficientes para estados de interacción y superficies.
- No introducir un segundo color de acentuación que compita con el acento principal.

### 3.4 Colores semánticos

Los estados dispondrán de paletas semánticas independientes: éxito, información, advertencia y error. Cada estado podrá contar con variantes de luminosidad para fondos, texto, iconos y énfasis.

Reglas:

- Un color de estado solo se utiliza cuando el contenido representa realmente ese estado.
- El color de estado debe acompañarse de icono y texto; nunca depender exclusivamente del color.
- Las alertas pueden utilizar fondos suavemente tintados y gradientes leves que les den personalidad sin reducir legibilidad.
- El glassmorphism puede reforzar visualmente el tono del estado en contenedores flotantes.
- Los gráficos administran sus propias paletas desde código y no quedan restringidos a la paleta semántica global.
- Los estados de negocio de una aplicación se asignan a uno de los cuatro tonos (éxito, información, advertencia, error) y se distinguen por icono y texto. El sistema no añade colores de estado (ADR 0019).
- Los colores exactos de cada estado quedan pendientes de calibración y pruebas de contraste.

### 3.5 Tema oscuro

El tema oscuro utilizará negro grafito y tonalidades oscuras. Su identidad será un **neumorfismo oscuro**, acompañado por gradientes más vistosos de inspiración aurora boreal.

- Las superficies conservarán jerarquía mediante diferencias de luminosidad y profundidad.
- Los gradientes ambientales podrán aportar color y movimiento, sin competir con el contenido.
- El vidrio se adaptará al tema: el fondo detrás de una ventana flotante se oscurecerá o aclarará según corresponda.
- No convertir cada superficie en un gradiente; reservarlos para acentos y zonas ambientales.

## 4. Geometría y forma

- La geometría será orgánica y de radios muy amplios.
- El objetivo de radio principal es **32 px**, siempre que la escala y el tamaño del componente lo permitan.
- Los botones de texto y los botones mixtos tendrán forma de cápsula.
- Los botones compuestos únicamente por icono serán circulares.
- Las tarjetas compartirán un mismo radio; no crear radios diferentes según la importancia de la tarjeta.
- Evitar bordes estructurales visibles. La separación entre superficies se resuelve principalmente con fondo, sombra, iluminación y espacio.
- Cuando se requieran líneas (por ejemplo, divisores de tablas), serán finas y discretas.

## 5. Superficies y profundidad

### 5.1 Iluminación

La dirección de iluminación será diagonal, desde la zona superior izquierda. Las sombras se proyectarán de forma coherente con esa fuente de luz.

### 5.2 Regla de aplicación del neumorfismo

El neumorfismo se aplica principalmente a componentes interactivos. Una tarjeta contenedora ordinaria permanece plana y utiliza una sombra que delimite claramente su superficie.

- Componentes interactivos en reposo: elevados de forma evidente.
- Componentes presionados o editados: hundidos.
- Campos con texto escrito: permanecen hundidos mientras conservan contenido, de acuerdo con el comportamiento definido.
- Contenedores no interactivos: planos, sin relieve neumórfico exagerado.
- Sombras: combinación de sombras difusas y más definidas, según tamaño y profundidad.

### 5.3 Niveles de profundidad

Se utilizará una escala de cinco niveles:

| Nivel | Nombre | Uso |
|---|---|---|
| 0 | Plano | Fondo y superficies base. |
| 1 | Superficie | Controles o elementos con elevación ligera. |
| 2 | Interactivo | Botones y controles claramente elevados. |
| 3 | Flotante | Menús, selectores, tooltips y elementos superpuestos. |
| 4 | Modal | Ventanas y diálogos con máxima jerarquía. |

La escala define jerarquía, no obliga a utilizar una sombra idéntica en todos los componentes.

### 5.4 Variación controlada

Todos los componentes compartirán dirección de iluminación, lógica de elevación y lenguaje de sombras. La intensidad y la técnica pueden variar según la función:

- Botones: relieve neumórfico evidente.
- Inputs: relieve en reposo y hundimiento durante la edición.
- Tarjetas: sombra perimetral que delimite sin crear un borde.
- Filas seleccionadas: fondo tintado e iluminación de acento.
- Menús de vidrio: desenfoque, luminosidad y sombra ambiental; no aplicarles el relieve neumórfico convencional.

## 6. Glassmorphism

El vidrio es un lenguaje secundario, reservado para superficies que flotan sobre el contenido o que requieren separación contextual.

### 6.1 Componentes permitidos

- Menús contextuales, incluidos los abiertos con clic derecho.
- Menús desplegables.
- Tooltips.
- Notificaciones.
- Barras flotantes.
- Selectores.
- Ventanas y superficies superpuestas cuando la jerarquía lo justifique.

### 6.2 Tratamiento

- Vidrio incoloro.
- Desenfoque intenso; detrás debe poder distinguirse ligeramente la forma del contenido, pero no dificultar la lectura.
- Bordes luminosos sutiles, inspirados en la iluminación de interfaces de Apple.
- No implementar efectos de cristal líquido ni distorsiones costosas.
- Gradientes leves permitidos para dar identidad a elementos concretos, especialmente alertas y notificaciones.
- El color del vidrio debe ser compatible con el tema claro u oscuro.

### 6.3 Rendimiento

El desenfoque debe limitarse a superficies flotantes y evitar capas innecesarias. Si el dispositivo no puede sostener el efecto con fluidez, se priorizará la legibilidad y se reducirá el coste visual antes que degradar la respuesta de la aplicación.

## 7. Iconografía, SVG e ilustración

### 7.1 Fuente de iconos

La fuente principal de iconografía será el MCP de AnimateIcons:

- Documentación: https://animateicons.in/icons/docs/mcp
- Si el recurso no ofrece el icono requerido o su uso no resulta adecuado, utilizar Lucide como alternativa.
- No sustituir automáticamente la fuente principal por otra biblioteca sin justificación.
- La librería base usa Lucide (trazo 2.5 px). AnimateIcons se integra de forma opcional mediante el registro de iconos cuando aporte animación significativa (ADR 0007).

### 7.2 Estilo

- Combinación de iconos outline y rellenos según selección, estado y contexto.
- Grosor de trazo de referencia: **2.5 px**.
- Los iconos podrán animarse cuando exista una interacción o un estado que lo justifique.
- Dash/stroke animation se reserva para cargas, indicadores y elementos donde comunique actividad; no es necesaria en iconos estáticos de navegación.
- Controles, transiciones y elementos decorativos podrán utilizar animaciones SVG.
- Las ilustraciones del sistema serán SVG animados.

### 7.3 Animación de SVG

- Utilizar transformaciones de trazo, relleno, escala, posición y morfología cuando aporten significado.
- Combinar outline y fill según selección y estado.
- Evitar animación constante de todos los iconos.
- No animar elementos decorativos solo para demostrar capacidad técnica.
- Los efectos orgánicos deben recordar a gotas de agua que entran en contacto con una superficie y generan ondas o fusiones.

### 7.4 Carga

Se utilizará un isotipo animado basado en gotas o formas SVG que se fusionan y separan. Puede convivir con skeletons y animaciones de entrada. No se exige que cada carga utilice la animación completa: debe seleccionarse el patrón adecuado a la duración y contexto.

## 8. Movimiento e interacción

### 8.1 Principios

El movimiento será orgánico, elástico y con sensación física. La interacción entre SVG podrá generar transformaciones fluidas, similares a gotas de agua que se fusionan o se separan.

### 8.2 Duración

La referencia general para transiciones de interfaz será de **100 a 150 ms**. No es un límite absoluto para animaciones orgánicas, ambientales o de carga: estas pueden requerir una duración distinta para resultar naturales y no apresuradas.

### 8.3 Comportamientos aprobados

| Evento | Respuesta |
|---|---|
| Cursor sobre botón | Se eleva y se ilumina. |
| Pulsación de botón | Hundimiento físico evidente. |
| Cambio de pestaña | Transformación orgánica/líquida. |
| Apertura de ventana o menú | Escala desde el punto de interacción. |
| Entrada de contenido | Fade de entrada; se permiten librerías externas y skeletons. |
| Carga | Isotipo SVG animado cuando corresponda. |
| Fondo | Movimiento ambiental permitido, especialmente en tema oscuro. |

### 8.4 Movimiento ambiental

Se permiten luces y gradientes en movimiento lento en fondos seleccionados, principalmente en el tema oscuro. Deben ser discretos, no interferir con texto o controles y no provocar animación innecesaria de grandes áreas.

### 8.5 Accesibilidad y reducción de movimiento

Respetar `prefers-reduced-motion` de forma obligatoria. Cuando el usuario solicite movimiento reducido:

- Eliminar o reducir desplazamientos, rebotes, morfologías y movimiento ambiental.
- Mantener la información y la retroalimentación de estado.
- Sustituir movimientos complejos por cambios simples de opacidad o estado cuando sea necesario.
- No depender de una animación para comunicar éxito, error, selección o carga.

## 9. Arquitectura general de la aplicación

La aplicación es un SaaS web empresarial con orientación Desktop-first y adaptación móvil completa.

### 9.1 Estructura principal

- Sidebar colapsable.
- Área de trabajo con varias pestañas.
- Vistas principales de lista y detalle.
- Grupos de pestañas vinculados a una pestaña madre de lista.
- Contenido organizado mediante contenedores y tarjetas agrupadoras.
- Ventanas flotantes para operaciones contextuales y selección de objetos.

### 9.2 Sidebar y navegación

El sidebar debe ser completamente navegable cuando está expandido o colapsado.

Admite:

- Grupos globales separados visualmente, por ejemplo «General» y «Ventas».
- Elementos navegables.
- Elementos agrupadores con subelementos.
- Hasta tres niveles de profundidad.
- Un agrupador puede ser también un elemento navegable.
- Búsqueda propia para localizar módulos dentro del sidebar.
- Icono, texto y tratamiento visual para los elementos de navegación.

No se requiere una búsqueda global de toda la aplicación. Puede existir una paleta de comandos de navegación y acciones, accesible por teclado, que no sustituye a la búsqueda contextual de cada lista ni busca registros de negocio (ADR 0018).

### 9.3 Pestañas y grupos de detalles

Las vistas principales son una vista de lista y una vista de detalle.

Al abrir un registro desde una vista de lista:

1. Se abre una pestaña de detalle relacionada visualmente con la pestaña madre.
2. Los detalles relacionados forman un grupo de pestañas junto a la pestaña de lista.
3. El grupo dispone de un control para colapsarse desde la ventana de lista.
4. Al colapsarse, el grupo queda representado por un indicador compacto que muestra cuántos detalles están abiertos.
5. La vista de detalle puede representar un registro existente o un objeto nuevo y vacío.

El diseño debe hacer evidente la relación entre lista madre y detalles derivados, sin confundirlos con pestañas independientes.

### 9.4 Contenedores agrupadores

Existen dos presentaciones configurables del mismo concepto de contenedor:

- Contenedor tipo tarjeta.
- Contenedor simple, con padding configurable o sin él.

Los agrupadores permiten entre una y tres columnas:

- Una columna por defecto.
- Máximo tres columnas.
- Distribución dinámica según contenido y espacio disponible.

No crear más tipos visuales de agrupador solo para representar las variantes de padding.

### 9.5 Ventanas flotantes

Las ventanas flotantes podrán arrastrarse y cambiar de tamaño. Fuera de estas superficies, la disposición general de la aplicación será estática y estructurada; no se permitirá mover libremente los paneles principales.

Excepción: dentro de un panel de control, los widgets pueden reorganizarse y redimensionarse únicamente en un modo de edición explícito, con ajuste a rejilla y alternativa por teclado. La carcasa y las demás vistas permanecen estáticas (ADR 0017).

## 10. Componentes

### 10.1 Botones

Tres geometrías:

1. Botón circular con icono únicamente.
2. Botón cápsula con texto.
3. Botón cápsula con icono y texto.

Dos tratamientos:

- **Filled:** superficie rellena, normalmente elevada.
- **Bordered:** tratamiento secundario sin relleno dominante; no introducir bordes estructurales en otros componentes por analogía.

Los botones deben compartir estados y comportamiento: reposo, hover, presionado, foco, deshabilitado y carga, cuando aplique.

Ambos tratamientos, incluida la variante de peligro, usan los tokens de contraste del ADR 0028 (`--filled-danger-bg`, `--text-on-danger`, `--text-on-primary` (token previo), `--link-strong`, `--danger-text`, `--ring-primary` y `--ring-error`). El contorno aplica a bordered y al filled principal; el filled de peligro no lleva contorno.

### 10.2 Campos de entrada

- Elevados en reposo.
- Se hunden al interactuar o recibir entrada.
- Si conservan texto escrito, permanecen hundidos.
- El foco debe ser identificable además de por profundidad; utilizar el tratamiento de foco y el color principal sin depender únicamente del color.
- Los estados de validación deben ser visibles, comprensibles y consistentes.

### 10.3 Indicadores de estado

Cada indicador combina:

- Icono.
- Texto.
- Color semántico.

No comunicar estados exclusivamente mediante color.

### 10.4 Tarjetas y contenedores

- Las tarjetas no interactivas son planas.
- La sombra debe marcar claramente sus límites sin recurrir a un borde convencional.
- El radio es uniforme.
- Los agrupadores admiten una, dos o tres columnas, con una columna como valor predeterminado.

### 10.5 Tablas y vistas de lista

- Filas separadas por divisores muy tenues.
- La fila seleccionada utiliza fondo tintado e iluminación.
- Mantener densidad cómoda y legibilidad.
- Los filtros por columna pueden activarse desde un control situado en el encabezado correspondiente.
- Debe existir un constructor visual de consultas además de los filtros individuales.

Los detalles adicionales de paginación, selección múltiple, acciones por fila y comportamiento de encabezados no se han fijado todavía; deben implementarse de manera coherente con esta especificación y no tratarse como decisiones visuales aprobadas.

### 10.6 Formularios y vistas de detalle

- Organizar campos en secciones con encabezados.
- No añadir descripciones bajo los encabezados de sección por defecto.
- Utilizar contenedores agrupadores para distribuir campos.
- Permitir diseños de una a tres columnas, con una columna predeterminada.
- Las validaciones son obligatorias y deben ser visibles junto al control relacionado.

### 10.7 Selección de objetos

Un campo de selección de objetos abre una ventana con una vista de lista desde la que se pueden localizar y seleccionar registros. El patrón debe mantener coherencia con la vista de lista principal y con el sistema de ventanas flotantes.

### 10.8 Menús contextuales y desplegables

Utilizar superficies de vidrio con desenfoque intenso, iluminación de borde y sombra ambiental. Los menús contextuales pueden abrirse mediante clic derecho cuando corresponda al contexto.

### 10.9 Notificaciones

- Entrarán desde la esquina superior derecha.
- Se presentarán como tarjetas flotantes de vidrio.
- Podrán utilizar un tinte y gradiente pseudo-translúcido derivado del tema y del estado del mensaje.
- Deben incluir icono, texto y una jerarquía clara.
- El estado no se comunica exclusivamente mediante el color.

### 10.10 Modales

El fondo detrás de un modal se desenfoca. Según el tema activo, el tratamiento de fondo se aclara u oscurece para mantener contraste y separación. La ventana se abre escalando desde el punto de interacción cuando sea posible.

## 11. Consultas, filtros y operaciones empresariales

La aplicación dispondrá de filtros por columna y de un constructor visual de consultas.

El constructor deberá permitir expresar condiciones de consulta de manera visual y comprensible. La representación de campos, operadores y valores debe seguir los estilos de controles, superficies y jerarquías definidos en este documento.

La estructura exacta de grupos lógicos, operadores, anidamiento, paginación y acciones masivas queda pendiente de especificación funcional. No asumir que esos comportamientos están aprobados solo por aparecer en un ejemplo conceptual.

## 12. Diseño adaptable

Aunque el desarrollo se orienta inicialmente a escritorio, la experiencia móvil debe diseñarse como una experiencia completa, no como una reducción de la interfaz de escritorio.

- Todas las funciones esenciales deben poder utilizarse en móvil.
- La navegación debe transformarse en un menú flotante en móvil.
- Sidebar, pestañas, grupos de detalles y contenedores deben adaptarse al ancho disponible.
- Los agrupadores de hasta tres columnas deben reorganizarse para conservar legibilidad.
- Los controles deben mantener objetivos táctiles adecuados.
- No ocultar operaciones esenciales únicamente porque no quepan en la presentación de escritorio.
- La jerarquía visual y los estados deben conservarse entre tamaños.

Los puntos de quiebre exactos quedan pendientes de calibración durante la implementación responsiva.

## 13. Accesibilidad

La accesibilidad es obligatoria y no negociable.

- Contraste suficiente en texto, controles, iconos y estados.
- Foco visible y navegabilidad por teclado.
- Estados expresados mediante icono, texto y color cuando sean semánticos.
- Soporte para `prefers-reduced-motion`.
- Etiquetas accesibles para controles exclusivamente iconográficos.
- No usar animación como único canal de comunicación.
- Mantener legibilidad en fondos con blur, gradientes y transparencias.
- No depender exclusivamente de hover para revelar acciones esenciales.

## 14. Rendimiento

- Evitar efectos de cristal líquido y distorsiones complejas.
- Reservar blur intenso para elementos flotantes.
- Evitar animaciones permanentes en iconos de navegación y controles sin interacción.
- Limitar las áreas afectadas por movimiento ambiental.
- Preferir animaciones SVG y CSS eficientes.
- Se permite utilizar bibliotecas externas para animaciones de entrada cuando aporten valor y no dupliquen innecesariamente el sistema.
- La respuesta de interacción y la legibilidad tienen prioridad sobre la complejidad del efecto.

## 15. Arquitectura de estilos

Vue será el framework de interfaz y las variables CSS serán la fuente de verdad del sistema visual.

### 15.1 Variables

Organizar variables por intención y no por componente aislado. Familias recomendadas:

- Color: fondo, superficie, texto, principal, secundario, acento y estados semánticos.
- Tipografía: familias, pesos, tamaños y alturas de línea.
- Geometría: radios, cápsulas y dimensiones recurrentes.
- Profundidad: niveles 0 a 4 y sombras de interacción.
- Vidrio: blur, luminosidad, tinte y sombra ambiental.
- Movimiento: duración, curva y parámetros reutilizables.
- Espaciado: escala común para composición y densidad.

Los valores exactos de tokens no definidos en este documento deben calibrarse y documentarse antes de considerarse definitivos.

### 15.2 Tokens de animación

No crear un token para cada animación. Convertir valores repetidos en tokens cuando exista repetición significativa y eso facilite mantener consistencia. La referencia general de transiciones es 100–150 ms.

### 15.3 Prohibición de estilos improvisados

Los componentes no deben introducir colores, radios, sombras, bordes, gradientes o animaciones arbitrarios. Si aparece una necesidad no cubierta, se debe ampliar este sistema de forma explícita y reutilizable.

## 16. Reglas para componentes generados automáticamente

Como el framework genera interfaces a partir de metadatos y definiciones de clases, cada componente generado debe:

1. Utilizar los componentes compartidos del sistema.
2. Heredar tipografía, color, geometría, profundidad y estados de los tokens globales.
3. Respetar la densidad cómoda y las reglas de agrupación.
4. Aplicar los patrones de lista, detalle, selección y formularios descritos aquí.
5. No inventar una presentación visual por tipo de dato si ya existe un patrón común.
6. Mostrar validaciones de manera consistente.
7. Mantener comportamiento adaptable a móvil.
8. Respetar accesibilidad y movimiento reducido.

## 17. Pendientes de calibración, no bloqueantes

Los siguientes puntos no impiden utilizar esta especificación como base de implementación. Deben resolverse mediante prototipos y pruebas, sin inventar decisiones en silencio:

- HEX definitivos y escalas tonales del jade, secundario y estados semánticos.
- Escala completa de tipografía y familia monoespaciada.
- Valores numéricos definitivos de sombras, blur y niveles de profundidad.
- Curvas de aceleración y duraciones específicas para animaciones orgánicas.
- Puntos de quiebre responsivos.
- Detalles funcionales de paginación, acciones por fila, selección múltiple y grupos lógicos del constructor de consultas.

## 18. Criterios de aceptación visual

Una pantalla cumple este sistema cuando:

- Se reconoce la identidad jade/neumórfica sin depender de bordes convencionales.
- Los componentes interactivos se distinguen de los contenedores planos.
- Los elementos flotantes utilizan vidrio de forma selectiva y legible.
- La profundidad es coherente con los niveles establecidos.
- Los botones respetan las tres geometrías y los dos tratamientos aprobados.
- Los campos reflejan correctamente sus estados elevado y hundido.
- Los estados semánticos incluyen icono, texto y color.
- Las tablas, formularios, listas y detalles mantienen patrones comunes.
- El movimiento aporta respuesta y personalidad sin entorpecer el trabajo.
- La aplicación funciona en móvil y respeta accesibilidad y movimiento reducido.
- No se han añadido colores, estilos ni efectos arbitrarios fuera del sistema.

---

**Principio final:** el sistema debe sentirse vivo, suave y físico, pero nunca caprichoso. Cada efecto existe por una razón; cada componente comparte una identidad; cada pantalla generada parece parte de la misma aplicación.

---

## Historial de enmiendas

Todas aprobadas por el responsable del proyecto mediante ADR (gobierno: ADR 0001).

| Fecha | ADR | Sección | Cambio |
|---|---|---|---|
| 2026-11-28 | 0004 | §2.1 | Modo de densidad compacto |
| 2026-11-28 | 0005 | §2.1 | Cifras tabulares alineadas a la derecha |
| 2026-11-28 | 0006 | §3.4 | Estados de negocio sobre cinco tonos |
| 2026-11-28 | 0007 | §7.1 | Lucide base, AnimateIcons opcional |
| 2026-11-28 | 0017 | §9.5 | Widgets reorganizables en modo de edición |
| 2026-11-28 | 0018 | §9.2 | Paleta de comandos de navegación y acciones |
| 2026-12-05 | 0019 | §2.1 y §3.4 | Cuatro tonos de estado y objetivo táctil de 24 px |
| 2026-12-12 | 0028 | §10.1 | Tokens de contraste de los tratamientos del botón |
