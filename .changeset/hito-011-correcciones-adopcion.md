---
'@nebulafrw/ui': patch
'@nebulafrw/tokens': patch
---

`NebulaTopbar` recorre los resultados de búsqueda con las flechas. Dentro de `NebulaAppContainer`, `NebulaFormActions` ocupa solo el área de contenido y varias barras se apilan sin taparse. `FloatingBar` usa todo el ancho disponible en pantallas estrechas. Los textos largos sin espacios ya no desbordan los avisos, las etiquetas ni las cabeceras de página. Se exportan `openShellTab` y `closeShellTab` con el tipo `TabsState`.
