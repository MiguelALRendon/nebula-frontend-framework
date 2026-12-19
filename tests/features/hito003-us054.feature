# language: es
Característica: Catálogo visual y regresión de capturas

  @borde @cubre:AC-054.2
  Escenario: Un cambio de sombra sin aprobar falla la compuerta visual
    Dado la tolerancia de captura de "packages/ui/playwright.config.ts"
    Y una captura de referencia de 1280 x 172 píxeles
    Cuando la captura nueva difiere en 3568 píxeles por un cambio de sombra
    Entonces la compuerta visual falla
    Y la compuerta no actualiza las referencias por sí sola

  @borde @cubre:AC-054.2
  Escenario: Una diferencia dentro de la tolerancia no falla la compuerta visual
    Dado la tolerancia de captura de "packages/ui/playwright.config.ts"
    Y una captura de referencia de 1280 x 172 píxeles
    Cuando la captura nueva difiere en 220 píxeles
    Entonces la compuerta visual pasa

  @borde @cubre:AC-054.2
  Escenario: Una diferencia apenas sobre la tolerancia falla la compuerta visual
    Dado la tolerancia de captura de "packages/ui/playwright.config.ts"
    Y una captura de referencia de 1280 x 172 píxeles
    Cuando la captura nueva difiere en 221 píxeles
    Entonces la compuerta visual falla

  @borde @cubre:AC-054.3
  Escenario: La matriz incluye movimiento reducido
    Cuando se construye la matriz de combinaciones
    Entonces la matriz tiene 8 combinaciones sin repetir
    Y 4 combinaciones usan movimiento "reduce"
    Y 4 combinaciones usan densidad "compact"
    Y 4 combinaciones usan el tema "dark"

  @error @cubre:AC-054.3
  Escenario: Una historia sin spec visual falla la regla de la matriz
    Dado la historia "packages/ui/src/components/NebulaCard.story.vue" sin spec visual
    Cuando se revisa la regla de la matriz
    Entonces la regla señala "e2e/NebulaCard.visual.spec.ts"

  @error @cubre:AC-054.3
  Escenario: Un spec visual que no usa la matriz falla la regla
    Dado la historia "packages/ui/src/components/NebulaCard.story.vue" con un spec que no usa la matriz
    Cuando se revisa la regla de la matriz
    Entonces la regla señala "e2e/NebulaCard.visual.spec.ts"

  @happy @cubre:AC-054.1
  Escenario: La historia del piloto tiene seis estados y su spec los captura en claro y oscuro
    Dado la historia real "packages/ui/src/components/NebulaButton.story.vue"
    Cuando se revisa la regla de la matriz
    Entonces la regla no señala nada
    Y la historia declara los estados "reposo, hover, presionado, foco, deshabilitado, cargando"
    Y el spec visual captura los mismos estados
    Y la matriz cubre los temas "light" y "dark"
