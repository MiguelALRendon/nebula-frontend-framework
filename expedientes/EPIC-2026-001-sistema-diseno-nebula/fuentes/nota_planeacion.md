# Nota de planeación de la iniciativa (sesión de trabajo, 2026-11-28 a 2026-12-02)

Fuente: Gestión de proyecto (usuario de la sesión). Lo que sigue son afirmaciones y decisiones hechas por esa persona en la sesión; no son afirmaciones sobre el comportamiento del software salvo que se diga lo contrario.

## Origen
- El proyecto parte de un documento de diseño (`DESIGN.md`) que describe un sistema de diseño para interfaces SaaS: neumorfismo, vidrio, geometría orgánica y movimiento SVG. El usuario dice que ese documento es parte de la «biblia» del proyecto.
- Se construyó una aplicación ficticia llamada Nébula (gestión de proyectos y operaciones) para probar visualmente el sistema de diseño. Esa aplicación no es el producto.
- El usuario describe el destino mayor como un framework completo para un ERP, que generaría interfaces a partir de metadatos (estilo XAF).

## Decisiones respondidas por el usuario (ronda de preguntas de la constitución)
1. Este repositorio es solo el sistema de diseño. El framework generador vive en otro repositorio y es el único consumidor directo de la librería.
2. Los paquetes se publican en el registro npm público.
3. Licencia MIT.
4. El nombre de publicación debe ser `@nebula`; el usuario se comprometió a verificar y reservar ese scope en npm (acción pendiente suya). Si estuviera ocupado se elegiría otro nombre.
5. Navegadores soportados: evergreen modernos (últimas dos versiones de Chrome, Edge, Firefox y Safari).
6. Accesibilidad verificable: WCAG 2.2 nivel AA.
7. Densidad: cómoda como predeterminada y modo compacto adicional.
8. Los cambios de diseño se registran con un ADR y, tras su aprobación, se enmienda `DESIGN.md`; solo el usuario autoriza esas enmiendas.
9. Cifras: números tabulares y alineados a la derecha.
10. Estados de negocio: se mapean a los cinco tonos existentes (éxito, información, advertencia, error, neutro) con icono y texto; la librería no añade colores.
11. Iconografía: Lucide como base y AnimateIcons como integración opcional.
12. Internacionalización: diccionario inyectable, español por defecto e inglés incluido.
13. Umbrales de calidad: 80 % de cobertura y 60 % de mutación sobre el código nuevo o modificado.
14. Documentación y regresión visual: catálogo con Histoire y pruebas de capturas con Playwright.
15. Alcance entre repositorios: los componentes de alto nivel visuales y genéricos (tabla, formulario, carcasa) pertenecen a este repositorio y se controlan solo con props, slots y servicios.
16. API pública sujeta a versionado semántico: props, eventos, slots y nombres de tokens CSS. Los valores de los tokens pueden ajustarse sin cambio mayor.
17. Rendimiento: presupuesto medible de peso y fluidez, con límites por punto de entrada.
18. Proceso de entrega: commits convencionales, Changesets y publicación desde CI tras aprobación.
19. Fuera de la versión 1: escritura de derecha a izquierda (RTL) e impresión y PDF.
20. Dentro de la versión 1, aunque requieren más trabajo: Gantt y planeación, editor de texto enriquecido y editor de flujos, tablero de widgets y paleta de comandos.
21. Dependencias externas pesadas: todo vive en `@nebula/ui` (el usuario eligió un solo paquete).
22. Las enmiendas A1 a A6 a `DESIGN.md` (densidad, cifras, estados, iconografía, widgets en modo de edición y paleta de comandos) fueron autorizadas por el usuario el 2026-11-28 y ya están aplicadas.

## Solicitud actual
- El usuario pidió una lista de 100 componentes nuevos, bien enlistados y con lo que hacen, con el mismo nivel de complejidad que los componentes actuales (ver `lista_100_componentes.md`).
- El usuario pidió no olvidar la parte de actualizar los componentes que ya existen (26 hoy) para que cumplan los mismos requisitos.
- El usuario quiere extraer los documentos (entendimiento y requerimientos) de todo lo que se está planeando, para luego ingerirlos con `/bossdream-project`.
- El usuario dio el ID `EPIC-2026-001` y la clasificación Complejo para esta iniciativa.

## Estado conocido de la implementación (hechos verificables en el repositorio)
- Monorepo con `@nebula/tokens`, `@nebula/ui` y la aplicación de demostración `apps/demo`.
- 26 exportaciones visuales existentes en `@nebula/ui` (22 componentes y 4 gráficas).
- Pipeline local con compilación de tipos, muro de estilos, Gherkin, pruebas unitarias y mutación; línea base de cobertura ≈ 13 % y mutación ≈ 17 %.
- La constitución del proyecto (`docs/constitution.md`) y 18 ADR están escritos y aceptados.
