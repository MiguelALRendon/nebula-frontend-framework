# @nebulafrw/tokens

Tokens CSS y estilos base del sistema de diseño Nébula (`DESIGN.md`). Variables CSS como fuente de verdad.

## Instalación

```bash
npm install @nebulafrw/tokens
```

Licencia MIT. Con `@nebulafrw/ui` se instalan juntos; este paquete también sirve solo, sin Vue.

Guías: [primeros pasos](https://github.com/MiguelALRendon/nebula-frontend-framework/blob/main/docs/human-explanations/primeros-pasos-con-nebula.md) y [tema, densidad y movimiento](https://github.com/MiguelALRendon/nebula-frontend-framework/blob/main/docs/to-skills/customize-theme-and-motion.md).

## Uso

```ts
import '@nebulafrw/tokens' // fuentes (Sora, Onest, JetBrains Mono) + tokens + base + movimiento + layout
```

Importaciones parciales: `@nebulafrw/tokens/tokens.css`, `/base.css`, `/motion.css`, `/layout.css`.

## Qué define
- **Color:** jade derivado de un único `--hue`; secundario más oscuro derivado; semánticos (éxito, info, aviso, error); claro y oscuro (`[data-theme]`).
- **Profundidad:** `--elev-1/2`, `--inset`, `--card-shadow`, `--float-shadow`, `--modal-shadow` (luz arriba-izquierda).
- **Vidrio:** `--glass-bg`, `--glass-blur`, `--glass-edge`.
- **Geometría, tipografía, espaciado, movimiento.**
- **Clases globales:** `.glass`, `.surface-*`, `.ambient`, `.enter`, `.page`, `.grid`/`.s3…s12`, `.stack`, `.inline`, `.kv`, `.list-row`, transiciones `pop`, `fade`, `view`, `slide`.

Personalizar el color principal: `document.documentElement.style.setProperty('--hue', '214')`.
Movimiento reducido: `prefers-reduced-motion` o `<html data-motion="reduce">`.
