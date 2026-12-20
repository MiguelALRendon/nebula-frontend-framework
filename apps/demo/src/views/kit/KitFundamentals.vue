<script setup lang="ts">
import { reactive, ref } from 'vue'
import {
  NebulaButton,
  NebulaField,
  NebulaSelect,
  NebulaBadge,
  NebulaCard,
  NebulaLoader,
  NebulaSkeleton,
  NebulaSwitch,
  NebulaCheckbox,
  NebulaSegmented,
  NebulaDialog,
  NebulaProgress,
  NebulaFloatingBar,
  openMenu,
  notify,
  vTooltip,
  NebulaRadio,
  NebulaRadioGroup,
  NebulaFloatingWindow,
  NebulaCheckboxGroup,
  NebulaSlider,
  NebulaRangeSlider,
  NebulaNumberInput,
  NebulaCurrencyInput,
  NebulaPercentInput,
  NebulaMaskedInput,
  NebulaPasswordInput,
  NebulaSearchInput,
  NebulaTextarea,
  NebulaTimePicker,
  NebulaDateTimePicker,
  NebulaDateRangePicker,
  NebulaMonthPicker,
  type NebulaDateRange,
} from '@miguelalrendon/ui'
import { TODAY_ISO } from '@/data/clock'
import { ws } from '@/stores/workspace'

const states = ['Normal', 'Hover', 'Presionado', 'Foco', 'Deshabilitado', 'Cargando']
const combos = [
  { n: 'Circular · Filled', v: 'filled', icon: true, text: false },
  { n: 'Circular · Bordered', v: 'bordered', icon: true, text: false },
  { n: 'Cápsula · Filled', v: 'filled', icon: false, text: true },
  { n: 'Cápsula · Bordered', v: 'bordered', icon: false, text: true },
  { n: 'Icono + texto · Filled', v: 'filled', icon: true, text: true },
  { n: 'Icono + texto · Bordered', v: 'bordered', icon: true, text: true },
  { n: 'Peligro · Filled', v: 'filled', icon: false, text: true, danger: true },
  { n: 'Peligro · Bordered', v: 'bordered', icon: false, text: true, danger: true },
] as const
const fs = (i: number) => (i === 1 ? 'hover' : i === 2 ? 'pressed' : i === 3 ? 'focus' : undefined)
const modal = ref(false),
  floating = ref(false),
  solo = ref<string | number>('correo'),
  bar = ref(false),
  chk = ref(true),
  sw = ref(true),
  seg = ref('a'),
  sel = ref('b'),
  txt = ref('Portal de envíos')
const loaderDemo = reactive({ on: false })
const options = [
  { value: 'a', label: 'Opción A' },
  { value: 'b', label: 'Opción B' },
  { value: 'c', label: 'Opción C' },
]
const entry = reactive({
  radio: 'a',
  checks: ['a'] as (string | number)[],
  level: 40,
  range: [20, 70] as [number, number],
  number: 3 as number | null,
  amount: 1250 as number | null,
  percent: 25 as number | null,
  phone: '',
  password: '',
  query: '',
  notes: '',
  time: '09:30',
  moment: `${TODAY_ISO}T09:30`,
  period: null as NebulaDateRange | null,
  month: TODAY_ISO.slice(0, 7),
})
function dd(e: MouseEvent) {
  const r = (e.currentTarget as HTMLElement).getBoundingClientRect()
  openMenu(
    [
      { label: 'Editar', icon: 'edit' },
      { label: 'Duplicar', icon: 'copy' },
      { label: 'Archivar', icon: 'archive' },
      { divider: true },
      { label: 'Eliminar', icon: 'trash', danger: true },
    ],
    r.left,
    r.bottom + 8,
    { anchorTop: r.top, title: 'Acciones' },
  )
}
function ctx(e: MouseEvent) {
  e.preventDefault()
  openMenu(
    [
      { label: 'Abrir', icon: 'external', hint: '↵' },
      { label: 'Copiar', icon: 'copy', hint: 'Ctrl C' },
      { label: 'Compartir', icon: 'share' },
      { divider: true },
      { label: 'Eliminar', icon: 'trash', danger: true },
    ],
    e.clientX,
    e.clientY,
    { title: 'Menú contextual' },
  )
}
function confirmModal() {
  modal.value = false
  notify('success', 'Confirmado')
}
const swatches = [
  ['--bg', 'Fondo'],
  ['--card', 'Tarjeta'],
  ['--text', 'Grafito'],
  ['--text-3', 'Gris'],
  ['--p-300', 'Jade 300'],
  ['--p-400', 'Jade 400'],
  ['--p-500', 'Jade 500'],
  ['--s-600', 'Sec. 600'],
  ['--s-700', 'Sec. 700'],
  ['--success-em', 'Éxito'],
  ['--info-em', 'Info'],
  ['--warning-em', 'Aviso'],
  ['--error-em', 'Error'],
]
</script>

<template>
  <div class="kit-family">
    <p class="muted">Los estados «Hover», «Presionado» y «Foco» están forzados para poder compararlos.</p>

    <NebulaCard title="Botones" class="enter" style="--i: 1">
      <div class="span-all scroll"
        ><table class="mx"
          ><thead
            ><tr
              ><th /><th v-for="s in states" :key="s">{{ s }}</th></tr
            ></thead
          >
          <tbody
            ><tr v-for="c in combos" :key="c.n"
              ><th>{{ c.n }}</th>
              <td v-for="(s, i) in states" :key="s">
                <NebulaButton
                  v-if="c.text"
                  :variant="c.v"
                  :danger="'danger' in c"
                  :icon="c.icon ? 'plus' : undefined"
                  :class="fs(i)"
                  :disabled="i === 4"
                  :loading="i === 5"
                  >Guardar</NebulaButton
                >
                <NebulaButton v-else :variant="c.v" icon="plus" :label="c.n" :class="fs(i)" :disabled="i === 4" :loading="i === 5" /> </td></tr></tbody></table
      ></div>
    </NebulaCard>

    <div class="grid">
      <NebulaCard title="Campos" class="s7 enter" :columns="2" style="--i: 2">
        <NebulaField label="Vacío" placeholder="Escribe aquí…" model-value="" />
        <NebulaField label="Enfocado" class="sunk focus" model-value="" placeholder="Foco con anillo" />
        <NebulaField v-model="txt" label="Con contenido" success="Se ve bien" />
        <NebulaField label="Inválido" model-value="ab" error="Usa al menos 5 caracteres." required />
        <NebulaField label="Deshabilitado" model-value="Solo lectura" disabled />
        <NebulaSelect
          v-model="sel"
          label="Selector"
          :options="[
            { value: 'a', label: 'Opción A' },
            { value: 'b', label: 'Opción B', hint: 'Con descripción' },
            { value: 'c', label: 'Opción C' },
          ]"
        />
        <div class="span-all inline lg"
          ><NebulaCheckbox v-model="chk" label="Casilla" /><NebulaSwitch v-model="sw" label="Interruptor" /><NebulaSegmented
            v-model="seg"
            label="Segmentado"
            :options="[
              { value: 'a', label: 'A', textLabel: 'Día' },
              { value: 'b', label: 'B', textLabel: 'Semana' },
              { value: 'c', label: 'C', textLabel: 'Mes' },
            ]"
        /></div>
      </NebulaCard>
      <div class="s5 stack">
        <NebulaCard title="Indicadores semánticos" class="enter" style="--i: 3"
          ><div class="span-all inline"
            ><NebulaBadge tone="success">Éxito</NebulaBadge><NebulaBadge tone="info">Información</NebulaBadge
            ><NebulaBadge tone="warning">Advertencia</NebulaBadge><NebulaBadge tone="error">Error</NebulaBadge
            ><NebulaBadge status="aprobado" size="sm"></NebulaBadge></div
        ></NebulaCard>
        <NebulaCard title="Carga" class="enter" style="--i: 4"
          ><div class="span-all stack"
            ><div class="inline lg"
              ><NebulaLoader :size="56" /><NebulaLoader :size="40" mode="static" /><div class="grow"
                ><NebulaSkeleton h="var(--sp-3)" /><div style="height: var(--sp-2)" /><NebulaSkeleton w="70%" h="var(--sp-3)" /></div></div
            ><NebulaProgress :value="64" thick /></div
        ></NebulaCard>
      </div>
    </div>

    <NebulaCard title="Entrada y selección" class="enter" style="--i: 5" :columns="3">
      <NebulaRadioGroup v-model="entry.radio" legend="Opciones únicas" :options="options" />
      <NebulaCheckboxGroup v-model="entry.checks" legend="Opciones múltiples" :options="options" />
      <div class="stack"><NebulaSlider v-model="entry.level" label="Nivel" /><NebulaRangeSlider v-model="entry.range" label="Intervalo" /></div>
      <NebulaNumberInput v-model="entry.number" label="Cantidad" />
      <NebulaCurrencyInput v-model="entry.amount" label="Importe" />
      <NebulaPercentInput v-model="entry.percent" label="Avance" />
      <NebulaMaskedInput v-model="entry.phone" label="Teléfono" mask="phone" />
      <NebulaPasswordInput v-model="entry.password" label="Contraseña" />
      <NebulaSearchInput v-model="entry.query" label="Buscar en el catálogo" shortcut="" />
      <NebulaTimePicker v-model="entry.time" label="Hora" />
      <NebulaDateTimePicker v-model="entry.moment" label="Fecha y hora" :today="TODAY_ISO" />
      <NebulaDateRangePicker v-model="entry.period" label="Periodo" :today="TODAY_ISO" />
      <NebulaMonthPicker v-model="entry.month" label="Mes" />
      <div class="stack" role="radiogroup" aria-label="Opciones sueltas">
        <NebulaRadio v-model="solo" value="correo" name="kit-solo" label="Avisar por correo" />
        <NebulaRadio v-model="solo" value="ninguno" name="kit-solo" label="No avisar" />
      </div>
      <div class="span-all"><NebulaTextarea v-model="entry.notes" label="Notas" :maxlength="280" /></div>
    </NebulaCard>

    <NebulaCard title="Superficies · niveles de profundidad" class="enter" style="--i: 5">
      <div class="span-all levels">
        <div v-for="(l, i) in ['Plano', 'Superficie', 'Interactivo', 'Flotante', 'Modal']" :key="l" class="lvl" :class="`l${i}`"
          ><b>Nivel {{ i }}</b
          ><span>{{ l }}</span></div
        >
      </div>
    </NebulaCard>

    <NebulaCard title="Elementos flotantes" class="enter" style="--i: 6">
      <div class="span-all inline lg">
        <NebulaButton variant="bordered" icon="down" @click="dd">Dropdown</NebulaButton>
        <NebulaButton variant="bordered" icon="info" v-tooltip="'Tooltip de vidrio con desenfoque'">Tooltip</NebulaButton>
        <div class="ctx" tabindex="0" @contextmenu="ctx">Clic derecho aquí</div>
        <NebulaButton variant="bordered" icon="bell" @click="notify('success', 'Notificación', 'Entra desde la esquina superior derecha.')"
          >Notificación</NebulaButton
        >
        <NebulaButton variant="bordered" icon="layers" @click="modal = true">Modal</NebulaButton>
        <NebulaButton variant="bordered" icon="sliders" @click="bar = !bar">Barra flotante</NebulaButton>
        <NebulaButton variant="bordered" icon="external" @click="floating = true">Ventana flotante</NebulaButton>
      </div>
      <p class="muted" style="margin-top: var(--sp-4)">El selector (arriba, en «Campos») también es de vidrio.</p>
    </NebulaCard>

    <NebulaCard title="Color y tipografía" class="enter" style="--i: 7" :columns="2">
      <div class="span-all sws"
        ><div v-for="s in swatches" :key="s[0]" class="swt"
          ><i :style="{ background: `var(${s[0]})` }" /><span>{{ s[1] }}</span
          ><code class="mono">{{ s[0] }}</code></div
        ></div
      >
      <div class="stack"
        ><h1 class="t1">Sora · Encabezados</h1><p>Onest · Interfaz y formularios: densidad cómoda para trabajar durante horas.</p
        ><p class="mono">JetBrains Mono · PRY-1042 · 2026-11-20T09:42</p></div
      >
    </NebulaCard>

    <NebulaDialog v-model="modal" title="Ventana modal" size="sm"
      ><p class="muted">Escala desde el punto donde hiciste clic y el fondo se desenfoca. Pulsa Esc para cerrar.</p
      ><template #footer
        ><NebulaButton variant="bordered" @click="modal = false">Cerrar</NebulaButton
        ><NebulaButton icon="check" data-autofocus @click="confirmModal">Confirmar</NebulaButton></template
      ></NebulaDialog
    >
    <NebulaFloatingWindow v-model="floating" title="Ventana flotante">
      <p class="muted">Se arrastra por la cabecera y se redimensiona desde la esquina.</p>
      <template #footer><NebulaButton @click="floating = false">Entendido</NebulaButton></template>
    </NebulaFloatingWindow>
    <NebulaFloatingBar :show="bar && ws.active === 'kit'"
      ><b>Barra flotante</b><NebulaButton size="sm" variant="bordered" icon="copy">Duplicar</NebulaButton
      ><NebulaButton size="sm" icon="check" @click="bar = false">Listo</NebulaButton></NebulaFloatingBar
    >
  </div>
</template>

<style scoped src="./kit.css"></style>

<style scoped>
.scroll {
  overflow-x: auto;
  padding: var(--sp-2) var(--sp-1) var(--sp-4);
}
.mx {
  border-spacing: 0;
  min-width: 900px;
  width: 100%;
}
.mx th {
  text-align: left;
  font-size: var(--fs-xs);
  color: var(--text-3);
  font-weight: var(--fw-bold);
  text-transform: uppercase;
  letter-spacing: 0.06em;
  padding: var(--sp-2) var(--sp-3);
  white-space: nowrap;
}
.mx td {
  padding: var(--sp-4) var(--sp-3);
}
.lg {
  gap: var(--sp-5);
}
.t1 {
  font-size: var(--fs-2xl);
}
.levels {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: var(--sp-4);
  padding: var(--sp-6);
  border-radius: var(--r-md);
  background:
    radial-gradient(circle at 20% 20%, var(--aurora-1), transparent 55%), radial-gradient(circle at 80% 70%, var(--aurora-2), transparent 55%), var(--bg);
}
.lvl {
  height: 110px;
  border-radius: var(--r-md);
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: var(--sp-1);
  font-size: var(--fs-sm);
}
.lvl b {
  font-family: var(--font-display);
}
.l0 {
  background: var(--bg);
}
.l1 {
  background: var(--surface);
  box-shadow: var(--elev-1);
}
.l2 {
  background: var(--surface);
  box-shadow: var(--elev-2);
}
.l3 {
  background: var(--glass-bg);
  backdrop-filter: blur(var(--glass-blur));
  box-shadow: var(--float-shadow), var(--glass-edge);
}
.l4 {
  background: var(--glass-bg-strong);
  backdrop-filter: blur(var(--glass-blur));
  box-shadow: var(--modal-shadow), var(--glass-edge);
}
.ctx {
  padding: var(--sp-3) var(--sp-5);
  border-radius: var(--r-pill);
  box-shadow: var(--inset);
  color: var(--text-2);
  cursor: context-menu;
  font-weight: var(--fw-medium);
}
.sws {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: var(--sp-4);
}
.swt {
  display: flex;
  flex-direction: column;
  gap: var(--sp-1);
  font-size: var(--fs-xs);
}
.swt i {
  height: 48px;
  border-radius: var(--r-sm);
  box-shadow: var(--card-shadow);
}
code {
  color: var(--text-3);
}
@media (max-width: 720px) {
  .levels {
    grid-template-columns: 1fr 1fr;
  }
}
</style>
