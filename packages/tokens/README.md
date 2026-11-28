# @nebula/tokens

Tokens CSS y estilos base del sistema de diseño Nébula (`DESIGN.md`). Variables CSS como fuente de verdad.

```ts
import '@nebula/tokens' // fuentes (Sora, Onest, JetBrains Mono) + tokens + base + movimiento + layout
```

Importaciones parciales: `@nebula/tokens/tokens.css`, `/base.css`, `/motion.css`, `/layout.css`.

## Qué define
- **Color:** jade derivado de un único `--hue`; secundario más oscuro derivado; semánticos (éxito, info, aviso, error); claro y oscuro (`[data-theme]`).
- **Profundidad:** `--elev-1/2`, `--inset`, `--card-shadow`, `--float-shadow`, `--modal-shadow` (luz arriba-izquierda).
- **Vidrio:** `--glass-bg`, `--glass-blur`, `--glass-edge`.
- **Geometría, tipografía, espaciado, movimiento.**
- **Clases globales:** `.glass`, `.surface-*`, `.ambient`, `.enter`, `.page`, `.grid`/`.s3…s12`, `.stack`, `.inline`, `.kv`, `.list-row`, transiciones `pop`, `fade`, `view`, `slide`.

Personalizar el color principal: `document.documentElement.style.setProperty('--hue', '214')`.
Movimiento reducido: `prefers-reduced-motion` o `<html data-motion="reduce">`.
