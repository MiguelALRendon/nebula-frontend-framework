<script setup lang="ts">
import { computed, ref } from 'vue'
import { NCard, NButton, NBadge, NebulaDialog, NIcon, NField, notify, initials } from '@nebula/ui'
import { clients, projects, statusMeta, type Client } from '@/data/mock'
import { openProject, newProject } from '@/stores/projectTabs'
import { fmtMoney } from '@/utils/format'

const q = ref('')
const open = ref(false)
const cur = ref<Client>(clients[0])
const shown = computed(() => clients.filter((c) => (c.name + c.sector + c.city).toLowerCase().includes(q.value.toLowerCase())))
const cp = computed(() => projects.filter((p) => p.client === cur.value.id))
const show = (c: Client) => {
  cur.value = c
  open.value = true
}
const openFromDialog = (id: string) => {
  open.value = false
  openProject(id)
}
</script>

<template>
  <div class="page">
    <div class="page-head enter"
      ><div
        ><h2>Clientes</h2><p>{{ clients.length }} cuentas · {{ fmtMoney(clients.reduce((a, c) => a + c.mrr, 0)) }} de ingreso recurrente mensual</p></div
      ><div class="tools"><NField v-model="q" icon="search" type="search" placeholder="Buscar cliente…" /></div
    ></div>
    <div class="cards">
      <NCard
        v-for="(c, i) in shown"
        :key="c.id"
        class="enter"
        :style="{ '--i': i }"
        v-ctx="
          () => ({
            title: c.name,
            items: [
              { label: 'Ver cuenta', icon: 'eye', action: () => show(c) },
              { label: 'Escribir a ' + c.contact, icon: 'mail', action: () => notify('info', 'Mensaje', c.email) },
              { label: 'Copiar correo', icon: 'copy', action: () => notify('info', 'Correo copiado', c.email) },
              { divider: true },
              { label: 'Nuevo proyecto para este cliente', icon: 'addcircle', action: newProject },
            ],
          })
        "
      >
        <div class="span-all stack">
          <div class="inline"
            ><span class="logo" :style="{ '--h': c.hue }">{{ initials(c.name) }}</span
            ><div class="grow"
              ><h3>{{ c.name }}</h3
              ><small class="faint">{{ c.sector }} · {{ c.city }}</small></div
            ></div
          >
          <div class="nums"
            ><div class="kv"
              ><span class="k">Proyectos</span><span class="v">{{ projects.filter((p) => p.client === c.id).length }}</span></div
            ><div class="kv"
              ><span class="k">MRR</span><span class="v mono">{{ fmtMoney(c.mrr) }}</span></div
            ></div
          >
          <div class="inline"
            ><NButton size="sm" icon="eye" @click="show(c)">Ver cuenta</NButton
            ><NButton
              size="sm"
              variant="bordered"
              icon="mail"
              :label="`Escribir a ${c.contact}`"
              @click="notify('info', 'Mensaje', `Se abriría un correo para ${c.contact}.`)"
          /></div>
        </div>
      </NCard>
    </div>
    <div v-if="!shown.length" class="empty-state"><NIcon name="search" :size="34" /><b>Sin clientes que coincidan</b></div>

    <NebulaDialog v-model="open" :title="cur.name">
      <div class="stack">
        <div class="mgrid"
          ><div class="kv"
            ><span class="k">Contacto</span><span class="v">{{ cur.contact }}</span></div
          ><div class="kv"
            ><span class="k">Correo</span><span class="v mono">{{ cur.email }}</span></div
          ><div class="kv"
            ><span class="k">Sector</span><span class="v">{{ cur.sector }}</span></div
          ><div class="kv"
            ><span class="k">Ciudad</span><span class="v">{{ cur.city }}</span></div
          ></div
        >
        <h4>Proyectos</h4>
        <button v-for="p in cp" :key="p.id" class="list-row" @click="openFromDialog(p.id)"
          ><div class="grow"
            ><b>{{ p.name }}</b
            ><br /><small class="mono faint">{{ p.id }}</small></div
          ><NBadge :tone="statusMeta[p.status].tone" :icon="statusMeta[p.status].icon" size="sm">{{ statusMeta[p.status].label }}</NBadge></button
        >
        <p v-if="!cp.length" class="muted">Esta cuenta aún no tiene proyectos activos.</p>
      </div>
      <template #footer><NButton variant="bordered" @click="open = false">Cerrar</NButton></template>
    </NebulaDialog>
  </div>
</template>

<style scoped>
.cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: var(--sp-6);
}
.logo {
  width: 52px;
  height: 52px;
  border-radius: var(--r-md);
  display: grid;
  place-items: center;
  font-family: var(--font-display);
  font-weight: var(--fw-bold);
  background: linear-gradient(145deg, hsl(var(--h) 55% 84%), hsl(var(--h) 45% 72%));
  color: hsl(var(--h) 55% 17%);
  box-shadow: var(--elev-1);
  flex: none;
}
[data-theme='dark'] .logo {
  background: linear-gradient(145deg, hsl(var(--h) 45% 42%), hsl(var(--h) 45% 30%));
  color: hsl(var(--h) 60% 94%);
}
h3 {
  font-size: var(--fs-lg);
}
h4 {
  font-size: var(--fs-md);
}
small {
  font-size: var(--fs-sm);
}
.nums,
.mgrid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--sp-4);
}
@media (max-width: 720px) {
  .cards {
    grid-template-columns: 1fr;
  }
}
</style>
