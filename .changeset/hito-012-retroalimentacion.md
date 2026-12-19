---
'@nebulafrw/ui': patch
---

Componentes `NebulaAlert`, `NebulaBanner`, `NebulaResult`, `NebulaStatusDot`, `NebulaCounterBadge`, `NebulaTag`, `NebulaChip`, `NebulaSkeletonGroup`, `NebulaProgressRing` y `NebulaNotificationCenter`, y servicios `confirm()` y `prompt()` con sus anfitriones `NebulaConfirm` y `NebulaPrompt`, montados por `NebulaProvider`.

Historial de notificaciones (`pushNotification` y relacionados): todo `notify()` entra en él salvo con `history: false`. `pushNotification` admite `createdAt` y `read`. `NebulaDialog` admite `describedby` y `NebulaConfirm` enlaza con él su mensaje.
