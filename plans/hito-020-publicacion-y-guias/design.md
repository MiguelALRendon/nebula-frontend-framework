# Design — HITO-020 Publicación y guías

> Diseño del hito. Módulo: existente `packages/ui` y `packages/tokens` (solo metadatos de empaquetado) más `docs/` y raíz del repo. Cubre FEAT-016. Este hito no crea componentes: no aplica la tabla de requisitos comunes US-051 a US-057, US-060 ni US-070 (no aplica: el hito solo cambia metadatos de paquete, CI y documentación).

## Contexto

Publicar es una acción externa irreversible: la primera versión requiere aprobación explícita del solicitante (entendimiento.md:157) y la ejecuta el usuario a mano.

## Estado verificado del repo (2026-12-02)

- Sin `LICENSE*` en la raíz; sin `.changeset/`; `.github/workflows/` solo contiene `quality-gate.yml` (typecheck y `npm test -w @nebula/ui`).
- `packages/tokens/package.json` y `packages/ui/package.json`: `version 0.1.0`, sin `license`, `repository`, `publishConfig`; `files` = `["css","README.md"]` y `["dist","README.md"]`; ambos README existen.
- `packages/ui/package.json`: `peerDependencies["@nebula/tokens"]: "^0.1.0"`; sigue usando `lucide-vue-next` (HITO-002 lo migra a `@lucide/vue`); `sideEffects` incluye `./dist/nebula-ui.js` (TD-25).
- `apps/demo` es `private` y consume los paquetes con `"*"`; con `NEBULA_DIST=1` consume `dist` (`apps/demo/vite.config.ts:7-8`).
- El repo no tiene remoto de GitHub (`git remote -v` vacío).

## Decisiones

| Decision | Elegida | Descartadas + por que | ADR |
|---|---|---|---|
| Proceso de entrega | Commits convencionales + Changesets + CI que publica tras aprobación | Publicación manual con `npm publish` (descartada en ADR 0015: sin changelog reproducible) | ADR 0015 |
| Ejecución del hito | El usuario lo hace a mano, paso a paso | Ejecución por agente: la publicación es irreversible y hay bloqueantes externos (cuenta npm, remoto) | notas.md |
| Versionado en 0.x | La biblia manda: un cambio de nombres/props/eventos/slots/servicios/directivas/tokens se declara `major` aunque el paquete esté en 0.x; solo los valores de tokens van `minor` | ADR 0009 admite incompatibles en `minor` antes de 1.0.0 (docs/adr/0009:25): contradice AC-058.3. Se aplica la biblia (notas.md: la biblia manda). Ver pregunta abierta 1 | ADR 0009 |
| Dependencias internas | `@nebula/ui` declara `@nebula/tokens` como peer; Changesets `updateInternalDependencies: "patch"`, paquetes versionados de forma independiente (ADR 0015) | `fixed`/`linked` (acopla versiones; contradice ADR 0015 «se versionan de forma independiente») | ADR 0015 |

## Archivos a crear o modificar (lista para el usuario)

1. `LICENSE` (raíz): texto MIT.
2. `packages/tokens/package.json` y `packages/ui/package.json`: `license`, `repository` (url exacta del remoto), `publishConfig.access: "public"`, `homepage`, `keywords`; comprobar `files`.
3. `packages/tokens/README.md`, `packages/ui/README.md`: instalación (`npm install @nebula/ui @nebula/tokens vue`), importación de CSS y uso mínimo.
4. `package.json` (raíz): `@changesets/cli` en devDependencies y scripts `changeset`, `version-packages`, `release`.
5. `.changeset/config.json` (+ `.changeset/README.md` generado): `access: "public"`, `baseBranch: "main"`, `ignore: ["@nebula/demo"]`.
6. `.github/workflows/release.yml`: `changesets/action`, permisos, entorno con revisores, autenticación OIDC o token.
7. `.github/workflows/quality-gate.yml`: añadir verificación de Changeset en pull request (`npx changeset status --since=origin/main`) y de commit convencional.
8. Guías (Increment 2): rutas en el plan.md.
9. `docs/ARCHITECTURE.md`: enlace a las guías.

## Lineamientos

- Sin comentarios en el código (regla .claude/rules/comentarios.md); los YAML/JSON del hito no llevan comentarios.
- Sin código de componentes nuevo: no se tocan estilos.

## Preguntas abiertas para el usuario

1. AC-058.3 vs ADR 0009 en 0.x: ¿la primera publicación sale como `0.1.0` (cambios de nombres futuros = major → 1.0.0) o se publica directamente `1.0.0`? Supuesto — verificar: se aplica la biblia (major siempre) y la primera versión es `0.1.0`.
2. Autenticación de CI: publicación de confianza OIDC o token granular con Bypass 2FA (decisión diferida, plan.md bloqueante B2).
3. Mecanismo de aprobación: entorno de GitHub con revisores o aprobación del PR de versiones de Changesets.
4. Si el scope `@nebula` está ocupado: nombre alterno y número del ADR que sustituye a 0003 (supuesto — verificar: sería `docs/adr/0027-...`, siguiente libre tras 0026).
5. URL del remoto de GitHub (hoy no existe) para `repository.url`.

## Prueba simultánea

Directiva del usuario (prueba de multitesting simultaneo): en el QA Increment, todas las pruebas que puedan probarse en simultaneo se prueban en simultaneo. Con `qa.mode = costoso` (decision del usuario: ningun componente sin probar) `qa-run` orquesta los casos obligatorios uno por uno, asi que el paralelismo se exige dentro de cada ejecutor: Vitest con archivos en paralelo, Playwright con varios workers (accesibilidad y regresion visual en la misma tanda de navegador) y Stryker con concurrencia. Lo que comparte estado o depende de orden se serializa con motivo escrito. El reporte declara que corrio en paralelo, que en serie y por que, con tiempos.
