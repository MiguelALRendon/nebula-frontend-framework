---
id: skill-publicar-con-changesets
title: Publicar Nébula en GitHub Packages con Changesets
type: to-skill
status: current
source: both
last_verified: 2026-12-20
symbols: [changeset, version-packages, release, release.yml, publish-manual.yml]
related: [adr-0003, adr-0009, adr-0015, adr-0027, adr-0031, ref-quality-pipeline]
---

# Publicar Nébula en GitHub Packages con Changesets

Los paquetes `@miguelalrendon/tokens` y `@miguelalrendon/ui` se versionan por separado y se publican en GitHub Packages desde CI tras aprobación (ADR 0015, 0027 y 0031; el scope `@miguelalrendon` y el registro vienen del ADR 0031). Esta guía tiene dos partes: el flujo de cada contribución y las acciones únicas que solo el responsable del repositorio puede hacer.

## Declarar el impacto de un cambio

Cada pull request que toque `packages/` incluye un changeset y un commit convencional (`feat:`, `fix:`, `docs:`, `chore:`).

1. `npm run changeset`, elegir los paquetes afectados y el tipo.
2. Escribir una frase que describa el cambio para el changelog.
3. Commitear el archivo de `.changeset/` junto con el cambio.

Tabla de clasificación (la regla de la biblia manda también en 0.x, sobre ADR 0009):

| Cambio | Tipo |
|---|---|
| Renombrar o eliminar una prop, evento, slot, servicio, directiva o token CSS | `major` |
| Cambiar el tipo o el significado de una prop, evento o slot existente | `major` |
| Añadir un componente, una prop opcional, un evento, un slot o un token | `minor` |
| Cambiar solo el valor de un token (color, sombra, medida) | `minor` |
| Corregir un defecto o mejorar documentación sin tocar la API | `patch` |

Ejemplo: renombrar `--elev-1` a `--elevation-1` es `major`; oscurecer el valor de `--elev-1` es `minor`.

`@miguelalrendon/ui` declara `@miguelalrendon/tokens` como peer con el rango `>=0.1.0 <1.0.0` y Changesets solo actualiza ese peer cuando la versión sale del rango. Por eso un `minor` de tokens no vuelve mayor a `@miguelalrendon/ui` y un `major` de tokens sí. `apps/demo` está en `ignore`.

## Qué hace la integración continua

- `quality-gate.yml` en cada pull request: tipos, build de la librería, commits convencionales (`commitlint.config.mjs`), changeset presente (`changeset status`, omitido en la rama `changeset-release/main`), BDD, umbrales sobre lo cambiado, rendimiento, interacción, navegadores y mutación.
- `release.yml` en cada push a `main`: `verify` (tipos, build, pruebas, BDD y peso), `a11y` (accesibilidad automatizada en 6 fragmentos de Playwright), `audit-signoff` (firma de la auditoría con lector de pantalla: falla si falta una firma o no hay registros; solo `publish` depende de él), `version` (necesita `verify` y `a11y`; abre o actualiza el pull request `chore: version packages`; no depende de la firma) y `publish` (necesita `verify`, `a11y` y `audit-signoff`, solo sin changesets pendientes, en el entorno `npm-publish`, que espera a un revisor; publica en `https://npm.pkg.github.com` con `GITHUB_TOKEN` y `packages: write`, sin provenance ni token guardado).
- `publish-manual.yml`, solo con `workflow_dispatch`: la primera publicación. Entorno `npm-publish` (revisor), `npm ci`, `npm run build:lib` y `npm publish` de tokens y luego de ui; antes de cada uno consulta `npm view <nombre>@<versión>` y lo omite si ya existe, así que repetirlo es seguro.

El primer lanzamiento sale como `0.1.1`: los changesets de los hitos anteriores se convirtieron en `patch` y se reúnen en un solo registro del changelog porque nada se había publicado.

## Acciones únicas del responsable

Estado al 2026-12-20: el pull request de versiones (`0.1.1`) ya está fusionado en `main`; pendientes la primera publicación, la protección de `main` y `RELEASE_PR_TOKEN`.

### 1. Repositorio de GitHub (hecho)

Repositorio público `MiguelALRendon/nebula-frontend-framework`, remoto `origin`. El scope `@miguelalrendon` coincide con el dueño del repositorio (en minúsculas), requisito de GitHub Packages.

### 2. Ajustes del repositorio en GitHub

1. Hecho: el entorno `npm-publish` existe con el revisor `MiguelALRendon` (Settings, Environments). Si hay un solo revisor, dejar apagado «Prevent self-review».
2. Hecho: «Allow GitHub Actions to create and approve pull requests» está activado (Settings, Actions, General, Workflow permissions).
3. Pendiente, tras el primer push: Settings, Branches, Add rule para `main`: exigir pull request y el check `pipeline`. Requiere `RELEASE_PR_TOKEN`: sin él, el pull request de versiones lo abre `GITHUB_TOKEN`, no dispara `quality-gate.yml` y el check requerido nunca se ejecutaría, de modo que no se podría fusionar.
4. Pendiente: un token personal o de GitHub App en el secreto de repositorio `RELEASE_PR_TOKEN`. Es requisito para activar la protección de rama del punto 3.

### 3. Primera publicación

1. El pull request `chore: version packages` (versión `0.1.1`) ya está fusionado; hacer `git pull` en `main`.
2. En GitHub, pestaña Actions, elegir el workflow `publish-manual`, «Run workflow» sobre `main`.
3. Aprobar el entorno `npm-publish` cuando el run lo pida.
4. Verificar en la pestaña Packages del repositorio (o de la cuenta) que `@miguelalrendon/tokens` y `@miguelalrendon/ui` muestran `0.1.1`. Por línea de comandos, con el `.npmrc` de consumo descrito abajo: `npm view @miguelalrendon/ui version` y `npm view @miguelalrendon/tokens license` (`0.1.1` y `MIT`).

Si falla a medias, volver a ejecutarlo: omite lo ya publicado. La primera publicación no pasa por la compuerta `audit-signoff`; esa excepción queda declarada aquí y en el ADR 0031, y la revisión humana sigue siendo requisito de toda publicación por `release.yml` (la constitución exige revisión manual antes de cada versión publicada).

El run de `release.yml` que dispara la fusión del pull request de versiones se detiene en `audit-signoff` mientras falten las firmas de accesibilidad (por diseño) y no hace falta cancelarlo. Si ya estuvieran todas las firmas, `publish` pediría aprobación y fallaría o volvería a publicar la misma versión; rechazarlo en el entorno `npm-publish` si la primera publicación manual aún no se hizo.

Los paquetes quedan vinculados al repositorio por su `repository` en `package.json`; para que `GITHUB_TOKEN` pueda publicar versiones siguientes, en Package settings, Manage Actions access, el repositorio debe figurar con rol Write (GitHub lo asigna al publicar desde el workflow del repositorio).

### 4. Consumir los paquetes

Quien instale necesita, en su `.npmrc`:

```ini
@miguelalrendon:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${GITHUB_PACKAGES_TOKEN}
```

`GITHUB_PACKAGES_TOKEN` es un token personal clásico con el permiso `read:packages`: GitHub, Settings, Developer settings, Personal access tokens, Tokens (classic), Generate new token (classic), marcar `read:packages` y elegir una caducidad. Guardarlo en una variable de entorno, nunca en el repositorio. En un workflow de GitHub Actions basta `GITHUB_TOKEN` con `packages: read`.

### 5. Referencias de capturas y firma de accesibilidad

Con el remoto creado: lanzar `visual-baseline.yml` desde GitHub Actions, descargar el artefacto `visual-references` y commitear `packages/ui/e2e/__screenshots__/`. Completar la revisión con lector de pantalla (`docs/catalog/auditoria-lector-pantalla.md`) y firmar `Auditoria WCAG 2.2 AA: pasada (fecha)` en cada registro de `docs/catalog/registro-validacion/`; el job `audit-signoff` de `release.yml` falla, antes de la aprobación del entorno, mientras falte alguna firma; no bloquea la apertura del pull request de versiones. Esa revisión humana es requisito de la publicación por `release.yml` y se repite antes de cada versión.

## Publicar una versión siguiente

1. Los pull requests con su changeset se fusionan en `main`.
2. `release.yml` abre `chore: version packages`; revisar el changelog y fusionarlo.
3. En el siguiente push a `main` el job `publish` queda esperando; el revisor lo aprueba en la pestaña Actions y se publica en GitHub Packages.
4. Comprobar la versión en la pestaña Packages del repositorio o con `npm view @miguelalrendon/ui version`.

No ejecutar `npm run release` en local: publicar siempre desde los workflows.
