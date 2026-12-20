---
status: accepted
date: 2026-12-05
deciders: [Gestión de proyecto]
---

# 0020. `@lucide/vue` como registro base y AnimateIcons solo como punto de extensión

## Context and Problem Statement

El ADR 0003 fija `lucide-vue-next` como externo de `@miguelalrendon/ui` y el ADR 0007 fija Lucide como registro base con AnimateIcons como integración opcional. El registro npm marca `lucide-vue-next` como obsoleto (`npm view lucide-vue-next deprecated`: «Package deprecated. Please use @lucide/vue instead.»). Cambiar la dependencia después de publicar rompería a los consumidores, así que hay que fijarla antes. Los ADR aceptados son inmutables; este registro sustituye solo lo que dicen sobre el nombre del paquete y precisa la integración de AnimateIcons.

## Considered Options

- Mantener `lucide-vue-next`
- Migrar a `@lucide/vue` y dejar AnimateIcons solo como punto de extensión mediante `registerIcons`
- Migrar a `@lucide/vue` e integrar AnimateIcons de forma oficial

## Decision Outcome

Elegida: **`@lucide/vue` 1.86.0 (licencia ISC) como registro base, y AnimateIcons solo a través de `registerIcons`, sin integración oficial**, porque `lucide-vue-next` está obsoleto en npm y el ADR 0007 deja pendiente comprobar la licencia y la disponibilidad del recurso de AnimateIcons.

- Sustituye la mención de `lucide-vue-next` del ADR 0003 (externos de `@miguelalrendon/ui`) por `@lucide/vue`.
- Sustituye en el ADR 0007 el paquete de Lucide por `@lucide/vue`; el resto de ese ADR sigue vigente (trazo 2.5 px, `registerIcons`).
- `icons`, `registerIcons` e `IconName` conservan nombre y firma. El registro no es reactivo: los iconos propios o animados se registran antes de montar los componentes.

### Nota sobre idioma y formato regional (aclara el ADR 0008)

El ADR 0008 indica que el idioma elegido también gobierna el formato de fechas y números. Idioma y región son ejes independientes:

- `locale` (`es` por defecto, `en`) elige el diccionario de textos.
- `region` (`mx` por defecto, `us`, `ca`, y las que añada la aplicación) elige el formato. La librería no deriva la región del idioma.

Regla de etiqueta `Intl` al formatear fechas: sin partes textuales (sin `month` `long`, `short` o `narrow`, sin `weekday`, sin `dateStyle` `long`, `full` o `medium`) se usa el locale de la región; con partes textuales se usa el locale de la región si su idioma coincide con el idioma activo, y `<idioma activo>-<país de la región>` si no. Así el idioma gobierna las palabras y la región el orden numérico. Números y moneda usan siempre el locale de la región.

### Consequences

- Positiva: la librería deja de depender de un paquete obsoleto antes de la primera publicación.
- Positiva: ninguna dependencia de un recurso sin licencia declarada.
- Negativa: quien quiera iconos animados debe aportarlos y registrarlos.
- Neutral: los nombres de archivo internos difieren entre ambos paquetes; los exports PascalCase usados por el registro no cambian.

## More Information

Plan: `plans/hito-002-requisitos-comunes/plan.md`, increment 4. ADR relacionados: [0003](0003-monorepo-paquetes-licencia-npm.md), [0007](0007-iconografia-lucide-base-animateicons-opcional.md), [0008](0008-internacionalizacion-inyectable.md).

## Registro de aprobación

| Campo | Valor |
|---|---|
| Aprobado por | Gestión de proyecto (usuario de la sesión) |
| Fecha | 2026-12-12 |
| Estado | aprobado |
