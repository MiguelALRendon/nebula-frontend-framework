# Notas del proyecto

> Notas del equipo de desarrollo sobre este proyecto. La biblia (`requerimientos.md` y `entendimiento.md`) es de solo lectura para el coder: un cambio de alcance se corrige en el plugin de documentacion profesional y se vuelve a ingerir. Cada entrada va como un punto bajo `## Notas`; `/bossdream-plan` y `/bossdream-implement` las reciben como contexto.

## Notas
- Decision del usuario (2026-12-02): el renombrado de los 26 componentes existentes al prefijo Nebula es obligatorio (HITO-019), sin alias; la biblia manda: cuatro tonos y objetivo tactil de 24 px por encima de ADR 0004 y 0006.
- Decision del usuario (2026-12-02): ningun componente sin probar; sin exencion de presentacion/UI; cobertura 80 % y mutacion 60 %; qa.mode = costoso; pruebas de componentes en happy-dom con @vue/test-utils.
- Decision del usuario (2026-12-02): capturas con Playwright en navegador real, referencias solo desde CI; Histoire 1.0.0-beta.2 autorizada (Node >=22.12, Vue >=3.5.26); @lucide/vue en lugar de lucide-vue-next; AnimateIcons solo como punto de extension registerIcons.
- Decision del usuario (2026-12-02): bibliotecas pesadas propuestas por el planner: pdfjs-dist, Tiptap, @vue-flow/core y frappe-gantt condicionado a accesibilidad; ADR corto por biblioteca antes de implementar.
- Decision del usuario (2026-12-02): HITO-020 se ejecuta a mano por el usuario; cuenta npm, OIDC o token, remoto de GitHub y aprobacion de publicacion quedan diferidos a ese hito.
- Decision del usuario (2026-12-02): cada hito se commitea al cerrarse en feature/sistema-diseno-nebula, sin push.
- Decision del usuario (2026-12-04): el commit de cierre de cada hito incluye tambien plans/ y bossdream_projects/ (casillas marcadas y notas) para dejar rastro, aunque /bossdream-implement por defecto no los agregue. Al cerrar un hito, apuntar .claude/.active-plan al slug del hito siguiente.
- Regla tecnica comprobada en ensayo (2026-12-04, todos los hitos): en los .vue no usar `defineModel` ni `defineEmits([...])` con arreglo porque hacen fallar Stryker; declarar props y emits con tipos; `useI18n()` va en el nivel superior del setup y no dentro de `computed`.
- Ampliacion de la regla anterior (2026-12-04): `defineEmits` se asigna siempre a una constante (sin asignar rompe el dry run de Stryker) y no se usa `defineExpose` ni `defineModel` sin ensayo previo con Stryker.
