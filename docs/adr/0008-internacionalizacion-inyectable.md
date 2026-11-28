---
status: accepted
date: 2026-11-28
deciders: [Responsable del proyecto]
---

# 0008. Textos de la librería mediante diccionario inyectable

## Context and Problem Statement

Los componentes contienen textos propios (etiquetas del selector de fecha, mensajes del selector de objetos, textos accesibles) escritos hoy en español de forma fija. El framework generador y sus aplicaciones necesitan otros idiomas y textos de dominio.

## Considered Options

- Solo español
- Diccionario inyectable con español por defecto e inglés incluido
- Sin textos en la librería (todo por props)

## Decision Outcome

Elegida: **diccionario inyectable**, español por defecto e inglés incluido. El consumidor puede sustituir o ampliar el diccionario; el framework generador aporta los textos de su dominio.

Alcance: textos internos, etiquetas accesibles, nombres de meses y días y formatos de fecha derivados de la configuración regional. RTL queda fuera de la v1.

### Consequences

- Positiva: internacionalización sin acoplarse a una librería concreta.
- Negativa: cada componente nuevo debe declarar sus claves de texto y su traducción.
- Neutral: el idioma elegido también gobierna el formato de fechas y números de los componentes.

## More Information

Constitución, Restricciones. Fuera de alcance: escritura derecha-izquierda.
