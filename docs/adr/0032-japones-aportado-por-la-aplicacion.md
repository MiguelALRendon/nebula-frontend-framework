---
status: proposed
date: 2026-12-24
deciders: [Responsable del proyecto]
---

# 0032. Japonés aportado por la aplicación

## Context and Problem Statement

Winter, único consumidor directo de la librería, necesita el idioma japonés (petición NEB-REQ-01 de su catálogo). La constitución fija «español por defecto, con inglés incluido» y un diccionario inyectable; no dice cómo se incorpora un tercer idioma ni quién lo traduce.

## Considered Options

- Traducir las 663 claves de `es.ts` a un `ja.ts` propio de Nebula
- Un `ja.ts` parcial
- Reconocer `ja` sin diccionario propio y dejar que la aplicación aporte los textos

## Decision Outcome

Elegida: **reconocer `ja` sin diccionario propio**. `NebulaLocale` pasa a `'es' | 'en' | 'ja'`; la aplicación aporta sus textos con `extendDictionary('ja', …)` o `createI18n({ dictionaries })`. Una clave sin traducción japonesa se resuelve con la cadena `ja → en → es`; la cadena de `es` y `en` no cambia. La tipografía no cambia: el japonés usa la fuente del sistema y `DESIGN.md` no se modifica. Decisión del responsable del proyecto, 2026-12-24.

### Consequences

- Nebula no mantiene ni revisa traducciones japonesas; su calidad es de la aplicación. Descartada la traducción automática sin revisión y el diccionario parcial, que obligaría a mantener una paridad de claves que hoy solo se comprueba para `es` y `en`.
- La constitución admite este tercer idioma sin enmienda: el diccionario sigue siendo inyectable.
- Ampliar la unión es un cambio menor (`minor`); un `switch` exhaustivo del consumidor sobre `NebulaLocale` deberá cubrir `ja`.
- `formatDate` con palabras y `lang: 'ja'` usa `Intl` en japonés; el orden de la fecha sin palabras sigue siendo el de la región.
