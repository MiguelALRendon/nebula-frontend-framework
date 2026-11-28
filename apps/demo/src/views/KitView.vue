<script setup lang="ts">
import { reactive, ref } from 'vue'
import { NButton, NField, NSelect, NBadge, NCard, NLoader, NSkeleton, NSwitch, NCheckbox, NSegmented, NModal, NProgress, FloatingBar, openMenu, notify, vTooltip } from '@nebula/ui'

const states = ['Normal', 'Hover', 'Presionado', 'Foco', 'Deshabilitado', 'Cargando']
const combos = [
  { n: 'Circular · Filled', v: 'filled', icon: true, text: false }, { n: 'Circular · Bordered', v: 'bordered', icon: true, text: false },
  { n: 'Cápsula · Filled', v: 'filled', icon: false, text: true }, { n: 'Cápsula · Bordered', v: 'bordered', icon: false, text: true },
  { n: 'Icono + texto · Filled', v: 'filled', icon: true, text: true }, { n: 'Icono + texto · Bordered', v: 'bordered', icon: true, text: true },
] as const
const fs = (i: number) => (i === 1 ? 'hover' : i === 2 ? 'pressed' : i === 3 ? 'focus' : undefined)
const modal = ref(false), bar = ref(false), chk = ref(true), sw = ref(true), seg = ref('a'), sel = ref('b'), txt = ref('Portal de envíos')
const loaderDemo = reactive({ on: false })
function dd(e: MouseEvent) { const r = (e.currentTarget as HTMLElement).getBoundingClientRect(); openMenu([{ label: 'Editar', icon: 'edit' }, { label: 'Duplicar', icon: 'copy' }, { label: 'Archivar', icon: 'archive' }, { divider: true }, { label: 'Eliminar', icon: 'trash', danger: true }], r.left, r.bottom + 8, { title: 'Acciones' }) }
function ctx(e: MouseEvent) { e.preventDefault(); openMenu([{ label: 'Abrir', icon: 'external', hint: '↵' }, { label: 'Copiar', icon: 'copy', hint: 'Ctrl C' }, { label: 'Compartir', icon: 'share' }, { divider: true }, { label: 'Eliminar', icon: 'trash', danger: true }], e.clientX, e.clientY, { title: 'Menú contextual' }) }
const swatches = [['--bg', 'Fondo'], ['--card', 'Tarjeta'], ['--text', 'Grafito'], ['--text-3', 'Gris'], ['--p-300', 'Jade 300'], ['--p-400', 'Jade 400'], ['--p-500', 'Jade 500'], ['--s-600', 'Sec. 600'], ['--s-700', 'Sec. 700'], ['--success-em', 'Éxito'], ['--info-em', 'Info'], ['--warning-em', 'Aviso'], ['--error-em', 'Error']]
</script>

<template>
  <div class="page">
    <div class="page-head enter"><div><h2>Catálogo visual</h2><p>Todos los componentes y estados del sistema de diseño, en vivo. Los estados «Hover», «Presionado» y «Foco» están forzados para poder compararlos.</p></div></div>

    <NCard title="Botones" class="enter" style="--i:1">
      <div class="span-all scroll"><table class="mx"><thead><tr><th /><th v-for="s in states" :key="s">{{ s }}</th></tr></thead>
        <tbody><tr v-for="c in combos" :key="c.n"><th>{{ c.n }}</th>
          <td v-for="(s, i) in states" :key="s">
            <NButton v-if="c.text" :variant="c.v" :icon="c.icon ? 'plus' : undefined" :force-state="fs(i)" :disabled="i === 4" :loading="i === 5">Guardar</NButton>
            <NButton v-else :variant="c.v" icon="plus" :label="c.n" :force-state="fs(i)" :disabled="i === 4" :loading="i === 5" />
          </td></tr></tbody></table></div>
    </NCard>

    <div class="grid">
      <NCard title="Campos" class="s7 enter" :columns="2" style="--i:2">
        <NField label="Vacío" placeholder="Escribe aquí…" model-value="" />
        <NField label="Enfocado" force-state="focus" model-value="" placeholder="Foco con anillo" />
        <NField v-model="txt" label="Con contenido" success="Se ve bien" />
        <NField label="Inválido" model-value="ab" error="Usa al menos 5 caracteres." required />
        <NField label="Deshabilitado" model-value="Solo lectura" disabled />
        <NSelect v-model="sel" label="Selector" :options="[{ value: 'a', label: 'Opción A' }, { value: 'b', label: 'Opción B', hint: 'Con descripción' }, { value: 'c', label: 'Opción C' }]" />
        <div class="span-all inline lg"><NCheckbox v-model="chk" label="Casilla" /><NSwitch v-model="sw" label="Interruptor" /><NSegmented v-model="seg" label="Segmentado" :options="[{ value: 'a', label: 'A', textLabel: 'Día' }, { value: 'b', label: 'B', textLabel: 'Semana' }, { value: 'c', label: 'C', textLabel: 'Mes' }]" /></div>
      </NCard>
      <div class="s5 stack">
        <NCard title="Indicadores semánticos" class="enter" style="--i:3"><div class="span-all inline"><NBadge tone="success">Éxito</NBadge><NBadge tone="info">Información</NBadge><NBadge tone="warning">Advertencia</NBadge><NBadge tone="error">Error</NBadge><NBadge tone="neutral">Neutro</NBadge></div></NCard>
        <NCard title="Carga" class="enter" style="--i:4"><div class="span-all stack"><div class="inline lg"><NLoader :size="56" /><NLoader :size="40" mode="static" /><div class="grow"><NSkeleton h="14px" /><div style="height:8px" /><NSkeleton w="70%" h="14px" /></div></div><NProgress :value="64" thick /></div></NCard>
      </div>
    </div>

    <NCard title="Superficies · niveles de profundidad" class="enter" style="--i:5">
      <div class="span-all levels">
        <div v-for="(l, i) in ['Plano', 'Superficie', 'Interactivo', 'Flotante', 'Modal']" :key="l" class="lvl" :class="`l${i}`"><b>Nivel {{ i }}</b><span>{{ l }}</span></div>
      </div>
    </NCard>

    <NCard title="Elementos flotantes" class="enter" style="--i:6">
      <div class="span-all inline lg">
        <NButton variant="bordered" icon="down" @click="dd">Dropdown</NButton>
        <NButton variant="bordered" icon="info" v-tooltip="'Tooltip de vidrio con desenfoque'">Tooltip</NButton>
        <div class="ctx" tabindex="0" @contextmenu="ctx">Clic derecho aquí</div>
        <NButton variant="bordered" icon="bell" @click="notify('success', 'Notificación', 'Entra desde la esquina superior derecha.')">Notificación</NButton>
        <NButton variant="bordered" icon="layers" @click="modal = true">Modal</NButton>
        <NButton variant="bordered" icon="sliders" @click="bar = !bar">Barra flotante</NButton>
      </div>
      <p class="muted" style="margin-top:var(--sp-4)">El selector (arriba, en «Campos») también es de vidrio.</p>
    </NCard>

    <NCard title="Color y tipografía" class="enter" style="--i:7" :columns="2">
      <div class="span-all sws"><div v-for="s in swatches" :key="s[0]" class="swt"><i :style="{ background: `var(${s[0]})` }" /><span>{{ s[1] }}</span><code class="mono">{{ s[0] }}</code></div></div>
      <div class="stack"><h1 class="t1">Sora · Encabezados</h1><p>Onest · Interfaz y formularios: densidad cómoda para trabajar durante horas.</p><p class="mono">JetBrains Mono · PRY-1042 · 2026-11-20T09:42</p></div>
    </NCard>

    <NModal v-model="modal" title="Ventana modal" :width="480"><p class="muted">Escala desde el punto donde hiciste clic y el fondo se desenfoca. Pulsa Esc para cerrar.</p><template #footer><NButton variant="bordered" @click="modal = false">Cerrar</NButton><NButton icon="check" data-autofocus @click="modal = false; notify('success', 'Confirmado')">Confirmar</NButton></template></NModal>
    <FloatingBar :show="bar"><b>Barra flotante</b><NButton size="sm" variant="bordered" icon="copy">Duplicar</NButton><NButton size="sm" icon="check" @click="bar = false">Listo</NButton></FloatingBar>
  </div>
</template>

<style scoped>
.scroll { overflow-x: auto; padding: 8px 4px 16px; } .mx { border-spacing: 0; min-width: 900px; width: 100%; } .mx th { text-align: left; font-size: var(--fs-xs); color: var(--text-3); font-weight: 650; text-transform: uppercase; letter-spacing: 0.06em; padding: 8px 12px; white-space: nowrap; } .mx td { padding: 14px 10px; }
.lg { gap: var(--sp-5); } .t1 { font-size: var(--fs-2xl); }
.levels { display: grid; grid-template-columns: repeat(5, 1fr); gap: var(--sp-4); padding: var(--sp-6); border-radius: var(--r-md); background: radial-gradient(circle at 20% 20%, var(--aurora-1), transparent 55%), radial-gradient(circle at 80% 70%, var(--aurora-2), transparent 55%), var(--bg); }
.lvl { height: 110px; border-radius: var(--r-md); display: flex; flex-direction: column; justify-content: center; align-items: center; gap: 4px; font-size: var(--fs-sm); } .lvl b { font-family: var(--font-display); }
.l0 { background: var(--bg); } .l1 { background: var(--surface); box-shadow: var(--elev-1); } .l2 { background: var(--surface); box-shadow: var(--elev-2); }
.l3 { background: var(--glass-bg); backdrop-filter: blur(var(--glass-blur)); box-shadow: var(--float-shadow), var(--glass-edge); } .l4 { background: var(--glass-bg-strong); backdrop-filter: blur(var(--glass-blur)); box-shadow: var(--modal-shadow), var(--glass-edge); }
.ctx { padding: 12px 20px; border-radius: var(--r-pill); box-shadow: var(--inset); color: var(--text-2); cursor: context-menu; font-weight: 560; }
.sws { display: grid; grid-template-columns: repeat(auto-fill, minmax(120px, 1fr)); gap: var(--sp-4); } .swt { display: flex; flex-direction: column; gap: 4px; font-size: var(--fs-xs); } .swt i { height: 48px; border-radius: var(--r-sm); box-shadow: var(--card-shadow); } code { color: var(--text-3); }
@media (max-width: 720px) { .levels { grid-template-columns: 1fr 1fr; } }
</style>
