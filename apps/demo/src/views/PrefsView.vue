<script setup lang="ts">
import { ref } from 'vue'
import { fmtClock, fmtPercent, t } from '@/utils/format'
import { NebulaCard, NebulaSegmented, NebulaSwitch, NebulaSelect, NebulaButton, NebulaBadge, notify, useMedia, theme, density } from '@miguelalrendon/ui'

const reduced = useMedia('(prefers-reduced-motion: reduce)')
const emailOn = ref(true),
  pushOn = ref(false),
  digest = ref(true),
  lang = ref('es'),
  tz = ref('cdmx')
const hues = [
  { h: 158, n: 'Jade' },
  { h: 188, n: 'Lagoon' },
  { h: 214, n: 'Cielo' },
  { h: 262, n: 'Glicina' },
  { h: 332, n: 'Peonía' },
  { h: 28, n: 'Ámbar' },
]
</script>

<template>
  <div class="page">
    <div class="page-head enter"
      ><div><h2>Preferencias</h2><p>Ajusta la apariencia y los avisos de tu espacio de trabajo.</p></div></div
    >
    <div class="grid">
      <div class="s7 stack">
        <NebulaCard title="Apariencia" class="enter" style="--i: 1">
          <div class="span-all stack lg">
            <div class="row"
              ><div><b>Tema</b><p class="muted">Claro neumórfico o grafito con luces de aurora.</p></div
              ><NebulaSegmented
                v-model="theme.mode"
                label="Tema"
                :options="[
                  { value: 'light', label: 'Tema claro', icon: 'sun', textLabel: 'Claro' },
                  { value: 'dark', label: 'Tema oscuro', icon: 'moon', textLabel: 'Oscuro' },
                ]"
            /></div>
            <div
              ><b>Color principal</b><p class="muted">El secundario se deriva automáticamente como una versión más oscura.</p>
              <div class="sw" role="radiogroup" aria-label="Color principal"
                ><button
                  v-for="x in hues"
                  :key="x.h"
                  role="radio"
                  :aria-checked="theme.hue === x.h"
                  :class="{ on: theme.hue === x.h }"
                  :style="{ '--sh': x.h }"
                  :aria-label="x.n"
                  @click="theme.hue = x.h"
                  ><span class="pair"><i /><i /></span><small>{{ x.n }}</small></button
                ></div
              ></div
            >
            <div class="row"
              ><div><b>Densidad</b><p class="muted">Compacta reduce alturas de control, espaciados y filas de tabla.</p></div
              ><NebulaSegmented
                v-model="density.mode"
                label="Densidad"
                :options="[
                  { value: 'comfortable', label: 'Densidad cómoda', textLabel: 'Cómoda' },
                  { value: 'compact', label: 'Densidad compacta', textLabel: 'Compacta' },
                ]"
            /></div>
            <div class="row"
              ><div
                ><b>Movimiento</b
                ><p class="muted"
                  >«Sistema» respeta tu preferencia del sistema operativo{{ reduced ? ' (ahora pide reducirlo)' : '' }}. Reducido elimina rebotes, aurora y
                  morfología.</p
                ></div
              ><NebulaSegmented
                v-model="theme.motion"
                label="Movimiento"
                :options="[
                  { value: 'system', label: 'Según el sistema', textLabel: 'Sistema' },
                  { value: 'full', label: 'Animaciones completas', textLabel: 'Completo' },
                  { value: 'reduce', label: 'Movimiento reducido', textLabel: 'Reducido' },
                ]"
            /></div>
          </div>
        </NebulaCard>
        <NebulaCard title="Región" :columns="2" class="enter" style="--i: 2"
          ><NebulaSelect
            v-model="lang"
            label="Idioma"
            icon="lang"
            :options="[
              { value: 'es', label: 'Español (México)' },
              { value: 'en', label: 'English (US)', hint: 'No disponible en la demo' },
            ]" /><NebulaSelect
            v-model="tz"
            label="Zona horaria"
            icon="globe"
            :options="[
              { value: 'cdmx', label: 'Ciudad de México (GMT−6)' },
              { value: 'bog', label: 'Bogotá (GMT−5)' },
              { value: 'mad', label: 'Madrid (GMT+1)' },
            ]"
        /></NebulaCard>
      </div>
      <div class="s5 stack">
        <NebulaCard title="Avisos" class="enter" style="--i: 2">
          <div class="span-all stack lg">
            <label class="row"
              ><span><b>Correo</b><small class="muted">Resumen de cambios importantes.</small></span
              ><NebulaSwitch v-model="emailOn" label="Avisos por correo"
            /></label>
            <label class="row"
              ><span><b>Notificaciones push</b><small class="muted">En este navegador.</small></span
              ><NebulaSwitch v-model="pushOn" label="Notificaciones push"
            /></label>
            <label class="row"
              ><span
                ><b>Resumen semanal</b><small class="muted">{{ t('demo.prefs.digestTime', { time: fmtClock(8) }) }}</small></span
              ><NebulaSwitch v-model="digest" label="Resumen semanal"
            /></label>
          </div>
        </NebulaCard>
        <NebulaCard title="Probar notificaciones" class="enter" style="--i: 3">
          <div class="span-all inline"
            ><NebulaButton size="sm" icon="success" @click="notify('success', 'Cambios guardados', 'Tus preferencias están al día.')">Éxito</NebulaButton
            ><NebulaButton
              size="sm"
              variant="bordered"
              icon="info"
              @click="notify('info', 'Nueva versión disponible', 'Recarga cuando termines tu tarea actual.')"
              >Info</NebulaButton
            ><NebulaButton
              size="sm"
              variant="bordered"
              icon="warning"
              @click="notify('warning', t('demo.prefs.quotaTitle'), t('demo.prefs.quotaText', { percent: fmtPercent(92) }))"
              >Aviso</NebulaButton
            ><NebulaButton
              size="sm"
              variant="bordered"
              icon="error"
              danger
              @click="notify('error', 'No se pudo sincronizar', 'Revisa tu conexión e inténtalo de nuevo.')"
              >Error</NebulaButton
            ></div
          >
        </NebulaCard>
      </div>
    </div>
  </div>
</template>

<style scoped>
.row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--sp-4);
  flex-wrap: wrap;
}
.row > span {
  display: flex;
  flex-direction: column;
}
.row p,
small {
  font-size: var(--fs-sm);
}
.lg {
  gap: var(--sp-6);
}
.sw {
  display: flex;
  gap: var(--sp-3);
  flex-wrap: wrap;
  margin-top: var(--sp-4);
}
.sw button {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--sp-2);
  padding: var(--sp-3) var(--sp-4);
  border-radius: var(--r-md);
  background: var(--surface);
  box-shadow: var(--elev-2);
  transition:
    box-shadow var(--dur),
    transform var(--dur-lift) var(--ease-spring);
  font-size: var(--fs-xs);
  font-weight: var(--fw-strong);
  color: var(--text-2);
}
.sw button:hover {
  box-shadow: var(--elev-2-hover);
  transform: translateY(-2px);
}
.sw button:active {
  box-shadow: var(--inset-deep);
  transform: scale(0.97);
}
.sw button.on {
  box-shadow: var(--inset);
  color: var(--text);
  background: var(--primary-tint);
}
.pair {
  display: flex;
}
.pair i {
  width: var(--check-size);
  height: var(--check-size);
  border-radius: 50%;
  background: hsl(var(--sh) var(--avatar-from));
}
.pair i + i {
  margin-left: calc(var(--sp-2) * -1);
  background: hsl(var(--sh) var(--avatar-to));
}
</style>
