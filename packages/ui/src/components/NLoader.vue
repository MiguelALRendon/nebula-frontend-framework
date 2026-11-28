<script setup lang="ts">
/* Isotipo de Nébula: gotas que se separan y se fusionan (DESIGN.md §7.4).
   El filtro gooey (#nebula-goo) está definido una sola vez en App.vue. */
withDefaults(defineProps<{ size?: number; mode?: 'loading' | 'static' | 'hover'; label?: string }>(), { size: 48, mode: 'loading', label: 'Cargando' })
</script>

<template>
  <svg class="loader" :class="`m-${mode}`" :width="size" :height="size" viewBox="0 0 48 48" role="img" :aria-label="mode === 'loading' ? label : 'Nébula'">
    <g filter="url(#nebula-goo)">
      <circle class="d main" cx="24" cy="26" r="10" />
      <circle class="d a" cx="14" cy="16" r="6" />
      <circle class="d b" cx="35" cy="17" r="5" />
      <circle class="d c" cx="26" cy="38" r="4" />
    </g>
  </svg>
</template>

<style scoped>
.loader { display: block; overflow: visible; }
.d { fill: var(--primary); transition: transform 600ms var(--ease-spring); }
.d.b, .d.c { fill: var(--s-600); }
[data-theme='dark'] .d.b, [data-theme='dark'] .d.c { fill: var(--p-300); }
.d.main { transform-origin: 24px 26px; }
/* reposo: gotas casi tocándose */
.m-static .a { transform: translate(5px, 6px); }
.m-static .b { transform: translate(-6px, 5px); }
.m-static .c { transform: translate(0, -6px); }
.m-hover .a { transform: translate(5px, 6px); } .m-hover .b { transform: translate(-6px, 5px); } .m-hover .c { transform: translate(0, -6px); }
:global(.brand:hover) .m-hover .a, :global(.brand:focus-visible) .m-hover .a { transform: translate(-2px, -2px); }
:global(.brand:hover) .m-hover .b, :global(.brand:focus-visible) .m-hover .b { transform: translate(3px, -3px); }
:global(.brand:hover) .m-hover .c { transform: translate(2px, 5px); }
/* carga: separación y fusión continua */
.m-loading .main { animation: breathe 2.2s ease-in-out infinite; }
.m-loading .a { animation: sep-a 2.2s ease-in-out infinite; }
.m-loading .b { animation: sep-b 2.2s ease-in-out infinite 0.25s; }
.m-loading .c { animation: sep-c 2.2s ease-in-out infinite 0.5s; }
@keyframes breathe { 50% { transform: scale(0.88); } }
@keyframes sep-a { 0%, 100% { transform: translate(5px, 6px); } 50% { transform: translate(-3px, -4px); } }
@keyframes sep-b { 0%, 100% { transform: translate(-6px, 5px); } 50% { transform: translate(5px, -5px); } }
@keyframes sep-c { 0%, 100% { transform: translate(0, -6px); } 50% { transform: translate(3px, 8px); } }
@media (prefers-reduced-motion: reduce) {
  .m-loading .main, .m-loading .a, .m-loading .b, .m-loading .c { animation: pulse-rm 1.6s ease-in-out infinite !important; transform: none; }
  .m-loading .a { transform: translate(5px, 6px) !important; } .m-loading .b { transform: translate(-6px, 5px) !important; } .m-loading .c { transform: translate(0, -6px) !important; }
  @keyframes pulse-rm { 50% { opacity: 0.45; } }
}
</style>
