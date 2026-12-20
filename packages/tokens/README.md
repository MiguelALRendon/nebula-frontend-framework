# @miguelalrendon/tokens

Tokens CSS y estilos base del sistema de diseño Nébula (`DESIGN.md`). Variables CSS como fuente de verdad.

## Instalación

Los paquetes se publican en GitHub Packages, no en npm público. Antes de instalar, configurar el registro del scope y un token de lectura en el `.npmrc` del proyecto (o del usuario):

```ini
@miguelalrendon:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${GITHUB_PACKAGES_TOKEN}
```

`GITHUB_PACKAGES_TOKEN` es un token personal clásico con el permiso `read:packages` (GitHub, Settings, Developer settings, Personal access tokens, Tokens (classic), Generate new token). Se define como variable de entorno; no se escribe el valor en el repositorio. En CI de GitHub se puede usar `GITHUB_TOKEN` con `packages: read`.

```bash
npm install @miguelalrendon/tokens
```

Licencia MIT. Con `@miguelalrendon/ui` se instalan juntos; este paquete también sirve solo, sin Vue.

Guías: [primeros pasos](https://github.com/MiguelALRendon/nebula-frontend-framework/blob/main/docs/human-explanations/primeros-pasos-con-nebula.md) y [tema, densidad y movimiento](https://github.com/MiguelALRendon/nebula-frontend-framework/blob/main/docs/to-skills/customize-theme-and-motion.md).

## Uso

```ts
import '@miguelalrendon/tokens' // fuentes (Sora, Onest, JetBrains Mono) + tokens + base + movimiento + layout
```

Importaciones parciales: `@miguelalrendon/tokens/tokens.css`, `/base.css`, `/motion.css`, `/layout.css`.

## Qué define
- **Color:** jade derivado de un único `--hue`; secundario más oscuro derivado; semánticos (éxito, info, aviso, error); claro y oscuro (`[data-theme]`).
- **Profundidad:** `--elev-1/2`, `--inset`, `--card-shadow`, `--float-shadow`, `--modal-shadow` (luz arriba-izquierda).
- **Vidrio:** `--glass-bg`, `--glass-blur`, `--glass-edge`.
- **Geometría, tipografía, espaciado, movimiento.**
- **Clases globales:** `.glass`, `.surface-*`, `.ambient`, `.enter`, `.page`, `.grid`/`.s3…s12`, `.stack`, `.inline`, `.kv`, `.list-row`, transiciones `pop`, `fade`, `view`, `slide`.

Personalizar el color principal: `document.documentElement.style.setProperty('--hue', '214')`.
Movimiento reducido: `prefers-reduced-motion` o `<html data-motion="reduce">`.
