---
status: accepted
date: 2026-12-19
deciders: [responsable del proyecto]
---

# 0021. Renombrado de los componentes existentes al prefijo `Nebula` sin alias

## Context and Problem Statement

La API pública tenía tres convenciones de nombre: prefijo `N` (`NButton`), sin prefijo (`GlassMenu`, `ToastHost`) y gráficas sin prefijo (`BarChart`). Los componentes nuevos nacen `Nebula*`. El [ADR 0009](0009-api-publica-y-versionado-semantico.md) trata los nombres como API pública y pide deprecar antes de eliminar, pero el paquete aún no se ha publicado y ninguna versión externa depende de los nombres antiguos.

## Considered Options

- Renombrar sin alias, con la primera versión pública ya con los nombres `Nebula*`.
- Renombrar y conservar los nombres antiguos como alias deprecados.
- Conservar las tres convenciones.

## Decision Outcome

Elegida: **renombrar sin alias**, porque nadie consume aún los nombres antiguos: la deprecación del ADR 0009 protege a consumidores existentes y aquí no los hay. Los 24 componentes y gráficas pasan a `NebulaButton`, `NebulaIcon`, `NebulaLoader`, `NebulaBadge`, `NebulaAvatar`, `NebulaAvatarStack`, `NebulaProgress`, `NebulaSkeleton`, `NebulaCard`, `NebulaField`, `NebulaSelect`, `NebulaDatePicker`, `NebulaObjectPicker`, `NebulaSwitch`, `NebulaCheckbox`, `NebulaSegmented`, `NebulaFloatingBar`, `NebulaGlassMenu`, `NebulaToastHost`, `NebulaTooltipHost`, `NebulaAreaChart`, `NebulaBarChart`, `NebulaDonutChart` y `NebulaSparkline`. `NModal` ya no existe (`NebulaDialog` y `NebulaFloatingWindow`). Los tipos `SelectOption` y `PickItem` conservan su nombre.

### Consequences

- Positiva: una sola convención en la API; el changelog nace con los nombres definitivos.
- Negativa: cambio mayor (`major`) que toca librería, demo, historias, pruebas y documentación.
- Neutral: las clases CSS (`.n-icon`, `.n-num`) y las claves del diccionario no cambian.

## More Information

[plan de HITO-019](../../plans/hito-019-actualizacion-26-existentes/plan.md), [ADR 0009](0009-api-publica-y-versionado-semantico.md) y [ADR 0015](0015-proceso-de-entrega-changesets.md).

## Registro de aprobación

| Campo | Valor |
|---|---|
| Aprobado por | Gestión de proyecto (usuario de la sesión) |
| Fecha | 2026-12-19 |
| Estado | aprobado |
