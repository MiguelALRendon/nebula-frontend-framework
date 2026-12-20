<script setup lang="ts">
import { computed, ref } from 'vue'
import { NebulaCard, NebulaButton, NebulaBadge, NebulaDialog, NebulaIcon, NebulaField, notify, initials } from '@miguelalrendon/ui'
import { clients, projects, statusMeta, type Client } from '@/data/mock'
import { openProject, newProject } from '@/stores/projectTabs'
import { fmtCount, fmtMoney, t } from '@/utils/format'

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
        ><h2>Clientes</h2
        ><p>{{ t('demo.clients.summary', { count: fmtCount(clients.length), amount: fmtMoney(clients.reduce((a, c) => a + c.mrr, 0)) }) }}</p></div
      ><div class="tools"><NebulaField v-model="q" icon="search" type="search" placeholder="Buscar cliente…" /></div
    ></div>
    <div class="cards">
      <NebulaCard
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
            ><NebulaButton size="sm" icon="eye" @click="show(c)">Ver cuenta</NebulaButton
            ><NebulaButton
              size="sm"
              variant="bordered"
              icon="mail"
              :label="`Escribir a ${c.contact}`"
              @click="notify('info', 'Mensaje', `Se abriría un correo para ${c.contact}.`)"
          /></div>
        </div>
      </NebulaCard>
    </div>
    <div v-if="!shown.length" class="empty-state"><NebulaIcon name="search" :size="34" /><b>Sin clientes que coincidan</b></div>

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
          ><NebulaBadge :tone="statusMeta[p.status].tone" :icon="statusMeta[p.status].icon" size="sm">{{ statusMeta[p.status].label }}</NebulaBadge></button
        >
        <p v-if="!cp.length" class="muted">Esta cuenta aún no tiene proyectos activos.</p>
      </div>
      <template #footer><NebulaButton variant="bordered" @click="open = false">Cerrar</NebulaButton></template>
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
  width: var(--h-control-lg);
  height: var(--h-control-lg);
  border-radius: var(--r-md);
  display: grid;
  place-items: center;
  font-family: var(--font-display);
  font-weight: var(--fw-bold);
  background: linear-gradient(145deg, hsl(var(--h) var(--avatar-from)), hsl(var(--h) var(--avatar-to)));
  color: hsl(var(--h) var(--avatar-ink));
  box-shadow: var(--elev-1);
  flex: none;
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
