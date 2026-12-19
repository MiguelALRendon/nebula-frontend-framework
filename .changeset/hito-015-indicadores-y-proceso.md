---
'@nebulafrw/ui': patch
---

Componentes nuevos `NebulaStat`, `NebulaTimeline`, `NebulaStatusPipeline`, `NebulaApprovalTrail`, `NebulaDiffViewer`, `NebulaActivityFeed` y `NebulaCommentThread`, con tipos `StatTrend`, `StatComparison`, `TimelineItem`, `PipelineStage`, `ApprovalEntry`, `DiffField`, `DiffChange`, `FeedEvent`, `ThreadComment`, `ThreadAttachment` y `MentionOption`. Iconos nuevos `reply` y `equal` en el registro.

`NebulaStat` muestra valor con cifras tabulares, tendencia con icono y texto, comparación con variación calculada por la librería (guion con base cero o valores no numéricos) y sparkline con dos o más puntos; el color de la tendencia lo da el consumidor con `tone`. `NebulaTimeline` acepta tipos libres con `icon` y `tone`. `NebulaStatusPipeline` es de solo lectura, horizontal en ancho y vertical en estrecho. Etapas e historial de aprobaciones toman tono, icono y texto del catálogo de sub-estados o del dato del consumidor; la librería no conoce estados de negocio. Las tarjetas de indicador de Inicio de la demo usan `NebulaStat`.

`NebulaDiffViewer` compara por campo con el valor completo y muestra el cambio con icono y texto. `NebulaActivityFeed` agrupa por día con la fecha local del navegador. `NebulaCommentThread` solo muestra estados y avisa con eventos (`submit`, `reply`, `attach`, `remove-attachment`, `retry-attachment`, `cancel-attachment`, `mention-query`): las menciones las entrega la aplicación con `mentionOptions`, los adjuntos solo se eligen en el comentario nuevo y la aplicación guarda comentarios y archivos.

`NebulaCommentThread` ignora un segundo envío del mismo texto hasta que el borrador cambia, envía con Ctrl+Enter o Cmd+Enter y acepta `maxLength` con contador. Las etiquetas y valores largos sin espacios de `NebulaStat` ya no desbordan.
