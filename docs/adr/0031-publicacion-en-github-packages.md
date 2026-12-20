---
status: accepted
date: 2026-12-20
deciders: [Responsable del proyecto]
amends: 0027 (registro y scope), 0015 (autenticación de la publicación)
---

# 0031. Publicación en GitHub Packages con scope `@miguelalrendon`

## Context and Problem Statement

El ADR 0027 fijó el scope `@nebulafrw` en npm público, con primera publicación manual (`npm login` y 2FA) y publicador de confianza OIDC después. La cuenta de npm del responsable quedó suspendida y su autenticación en dos pasos con llave de seguridad impide publicar; el registro respondía 404 tras la autenticación. Los paquetes nunca se publicaron: la versión 0.1.1 está versionada y fusionada en `main`, pero no existe en ningún registro.

## Considered Options

- Esperar la recuperación de la cuenta de npm
- Publicar en GitHub Packages (`https://npm.pkg.github.com`) con scope `@miguelalrendon`
- Publicar en ambos registros

## Decision Outcome

Elegida: **GitHub Packages con scope `@miguelalrendon`**, sin alias, porque nada se publicó. El scope de GitHub Packages debe coincidir con el dueño del repositorio (`MiguelALRendon`, en minúsculas). Los nombres pasan a `@miguelalrendon/tokens` y `@miguelalrendon/ui`; `publishConfig` declara el registro y `access: public`. La licencia MIT, la estructura de monorepo y el flujo de Changesets siguen vigentes.

Aprobado expresamente por el responsable del proyecto el 2026-12-20.

Publicación:

- Primera publicación: workflow manual `publish-manual.yml` (`workflow_dispatch`), en el entorno `npm-publish` con revisor, con `GITHUB_TOKEN` y `packages: write`. Es idempotente: omite el paquete cuya versión ya existe. No exige la firma de la auditoría con lector de pantalla (`audit-signoff`), igual que la primera publicación manual prevista en el ADR 0027.
- Siguientes: `release.yml` (`publish`) con `packages: write` y `GITHUB_TOKEN`, tras `audit-signoff` y la aprobación del entorno.
- Provenance y Trusted Publisher de npm no aplican a GitHub Packages; no hay `id-token: write` ni `--provenance`.

### Consequences

- Positiva: no depende de la cuenta de npm; sin token propio guardado (se usa `GITHUB_TOKEN`).
- Negativa: instalar exige un `.npmrc` con `@miguelalrendon:registry=https://npm.pkg.github.com` y un token de lectura (`read:packages`), incluso con el paquete público. El único consumidor es el framework generador, que lo configura una vez.
- Negativa: sin provenance de npm.
- Neutral: si más adelante se quiere npm público, se puede publicar en ambos registros con otro ADR.
- Neutral: toda referencia a `@nebulafrw/` se reescribe a `@miguelalrendon/`, salvo los ADR 0003 y 0027, que conservan su texto histórico.

## More Information

Ver ADR 0003, 0015 y 0027, y la guía [publicar con Changesets](../to-skills/publicar-con-changesets.md).
