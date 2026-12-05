# Catálogo de sub-estados

estado: aprobado

Cada estado de negocio se asigna a un sub-estado de este catálogo y este a uno de cuatro tonos (US-067).

## Correspondencia de tonos

| tono | token y `StatusTone` |
|---|---|
| informacion | `info` |
| exito | `success` |
| advertencia | `warning` |
| error | `error` |

Los nombres de icono son de Lucide y están comprobados contra `lucide-vue-next` instalado (supuesto — verificar contra `@lucide/vue` cuando HITO-002 lo instale).

## Información

| id | tono | icono | texto es | texto en |
|---|---|---|---|---|
| borrador | informacion | file-pen-line | Borrador | Draft |
| pendiente | informacion | clock | Pendiente | Pending |
| en-revision | informacion | eye | En revisión | In review |
| enviado | informacion | send | Enviado | Sent |
| en-proceso | informacion | loader | En proceso | In progress |
| programado | informacion | calendar-clock | Programado | Scheduled |
| archivado | informacion | archive | Archivado | Archived |
| inactivo | informacion | circle-dashed | Inactivo | Inactive |
| guardando | informacion | save | Guardando | Saving |
| en-cola | informacion | list-ordered | En cola | Queued |
| subiendo | informacion | upload | Subiendo | Uploading |

Archivado e inactivo se asignan a información (supuesto — verificar).

## Éxito

| id | tono | icono | texto es | texto en |
|---|---|---|---|---|
| aprobado | exito | circle-check | Aprobado | Approved |
| pagado | exito | badge-check | Pagado | Paid |
| completado | exito | check-check | Completado | Completed |
| activo | exito | circle-check-big | Activo | Active |
| entregado | exito | package-check | Entregado | Delivered |
| conciliado | exito | git-compare | Conciliado | Reconciled |
| guardado | exito | circle-check | Guardado | Saved |
| en-linea | exito | wifi | En línea | Online |

## Advertencia

| id | tono | icono | texto es | texto en |
|---|---|---|---|---|
| por-vencer | advertencia | clock-alert | Por vencer | Due soon |
| parcial | advertencia | circle-dot-dashed | Parcial | Partial |
| en-espera | advertencia | pause | En espera | On hold |
| suspendido | advertencia | circle-pause | Suspendido | Suspended |
| con-observaciones | advertencia | triangle-alert | Con observaciones | With remarks |
| ocupado | advertencia | circle-minus | Ocupado | Busy |

## Error

| id | tono | icono | texto es | texto en |
|---|---|---|---|---|
| cancelado | error | circle-x | Cancelado | Cancelled |
| rechazado | error | ban | Rechazado | Rejected |
| vencido | error | octagon-alert | Vencido | Overdue |
| fallido | error | circle-alert | Fallido | Failed |
| anulado | error | file-x | Anulado | Voided |
| bloqueado | error | lock | Bloqueado | Blocked |
| desconectado | error | wifi-off | Desconectado | Offline |

`vencido` se asigna a error (supuesto — verificar).

## Reglas de uso

- Todo estado de negocio se asigna a un sub-estado y este a uno de los cuatro tonos; no existe tono neutro ni color nuevo (AC-053.2 y AC-053.3).
- Icono y texto son obligatorios además del color (`DESIGN.md` §10.3).
- Un sub-estado fuera del catálogo se agrega solo con aprobación de Gestión de proyecto (AC-067.2).
- Cada aplicación mapea su estado de dominio a un sub-estado; la librería no conoce modelos de negocio.

## Registro de aprobación

| Campo | Valor |
|---|---|
| Aprobado por | Gestión de proyecto (usuario de la sesión) |
| Fecha | 2026-12-05 |
| Versión aprobada | 1 |
| Estado | aprobado |
