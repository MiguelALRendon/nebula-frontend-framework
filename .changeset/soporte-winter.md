---
'@miguelalrendon/ui': minor
---

`NebulaField` acepta la propiedad `autocomplete` y `NebulaLocale` reconoce `ja`. Nebula no trae textos japoneses: la aplicación los aporta con `extendDictionary('ja', …)` o `createI18n`, y lo que falte se resuelve con la cadena `ja → en → es`. Un `switch` exhaustivo sobre `NebulaLocale` en el código de un consumidor deberá cubrir `ja`.
