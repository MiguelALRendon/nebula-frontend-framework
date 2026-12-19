<script setup lang="ts">
import { computed, inject, nextTick, ref, useId, useTemplateRef } from 'vue'
import NebulaButton from './NebulaButton.vue'
import NebulaIcon from './NebulaIcon.vue'
import NebulaCounterBadge from './NebulaCounterBadge.vue'
import { NEBULA_NOTIFICATIONS, notificationsStore, type NebulaNotification } from '../stores/notifications'
import { useI18n } from '../utils/i18n'
import { usePopoverLayer } from '../utils/popoverLayer'
import { formatDate } from '../utils/region'
import { stackFloor } from '../utils/stackFloor'
import { toneClass, toneIcon, resolveTone } from '../utils/tones'

const PANEL_WIDTH = 416

const props = defineProps<{ items?: NebulaNotification[]; maxItems?: number }>()
const emit = defineEmits<{ read: [id: number]; 'read-all': []; remove: [id: number] }>()
const i18n = useI18n()
const store = inject(NEBULA_NOTIFICATIONS, notificationsStore)
const panelId = useId()
const bell = useTemplateRef<InstanceType<typeof NebulaButton>>('bell')
const panel = useTemplateRef<HTMLElement>('panel')
const anchor = computed(() => (bell.value?.$el as HTMLElement | undefined) ?? null)
const layer = usePopoverLayer(anchor, panel, PANEL_WIDTH, { alignRight: true, underModals: true })
const floor = ref(0)

const all = computed(() => props.items ?? store.notifications)
const dated = (item: NebulaNotification) => typeof item.createdAt === 'number' && !Number.isNaN(new Date(item.createdAt).getTime())
const age = (item: NebulaNotification) => (dated(item) ? item.createdAt : 0)
const rows = computed(() => [...all.value].sort((a, b) => age(b) - age(a)).slice(0, props.maxItems))
const unread = computed(() => all.value.filter((item) => !item.read).length)
const time = (at: number) => formatDate(at, { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })

async function toggle(): Promise<void> {
  if (layer.open.value) return layer.hide()
  floor.value = stackFloor(anchor.value!)
  await layer.show()
}

function read(item: NebulaNotification): void {
  if (item.read) return
  if (!props.items) store.markRead(item.id)
  emit('read', item.id)
}

function readAll(): void {
  if (!props.items) store.markAllRead()
  emit('read-all')
}

async function remove(id: number, index: number): Promise<void> {
  if (!props.items) store.removeNotification(id)
  emit('remove', id)
  await nextTick()
  if (!panel.value || panel.value.contains(document.activeElement)) return
  const buttons = panel.value.querySelectorAll<HTMLElement>('.drop')
  const next = buttons[Math.min(index, buttons.length - 1)] ?? panel.value
  next.focus()
}
</script>

<template>
  <div class="center">
    <NebulaCounterBadge :value="unread" :label="i18n.t('nebula.notifications.unreadCount')">
      <span class="bell">
        <NebulaButton
          ref="bell"
          icon="bell"
          variant="bordered"
          :label="i18n.t('nebula.notifications.open')"
          :aria-expanded="layer.open.value"
          :aria-controls="layer.open.value ? panelId : undefined"
          @click="toggle"
        />
      </span>
    </NebulaCounterBadge>
    <Teleport v-if="layer.open.value" to="body">
      <section
        :id="panelId"
        ref="panel"
        class="glass panel"
        role="dialog"
        tabindex="-1"
        :aria-label="i18n.t('nebula.notifications.title')"
        :style="{
          left: `${layer.placement.value.x}px`,
          top: `${layer.placement.value.y}px`,
          width: `${layer.placement.value.width}px`,
          maxHeight: `${layer.placement.value.maxHeight}px`,
          zIndex: `max(${layer.zIndex(1)}, ${floor})`,
        }"
      >
        <header class="head">
          <h3>{{ i18n.t('nebula.notifications.title') }}</h3>
          <NebulaButton v-if="rows.length" class="all" size="sm" variant="bordered" icon="check" @click="readAll">{{
            i18n.t('nebula.notifications.markAllRead')
          }}</NebulaButton>
        </header>
        <ul v-if="rows.length" class="rows">
          <li v-for="(item, index) in rows" :key="item.id" class="row" :class="[toneClass(item.tone), { unread: !item.read }]">
            <button class="main" type="button" @click="read(item)">
              <NebulaIcon :name="toneIcon[resolveTone(item.tone)]" class="tone" />
              <span class="content">
                <span class="title">{{ item.title }}</span>
                <span v-if="item.text" class="text">{{ item.text }}</span>
                <time v-if="dated(item)" class="time n-num" :datetime="new Date(item.createdAt).toISOString()">{{ time(item.createdAt) }}</time>
                <span v-if="!item.read" class="sr-only">{{ i18n.t('nebula.notifications.unread') }}. {{ i18n.t('nebula.notifications.markRead') }}</span>
              </span>
              <span v-if="!item.read" class="dot" aria-hidden="true" />
            </button>
            <NebulaButton
              class="drop"
              size="sm"
              variant="bordered"
              icon="close"
              :label="i18n.t('nebula.notifications.remove')"
              @click="remove(item.id, index)"
            />
          </li>
        </ul>
        <p v-else class="empty">{{ i18n.t('nebula.notifications.empty') }}</p>
      </section>
    </Teleport>
  </div>
</template>

<style scoped src="../styles/tones.css"></style>

<style scoped>
.center {
  display: inline-flex;
}
.bell {
  display: inline-flex;
}
.panel {
  position: fixed;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: var(--sp-4);
  border-radius: var(--r-card);
  background: var(--glass-bg-strong);
  color: var(--text);
  text-align: left;
}
.head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--sp-3);
  margin-bottom: var(--sp-3);
}
h3 {
  font-size: var(--fs-lg);
}
.rows {
  display: flex;
  flex-direction: column;
  gap: var(--sp-2);
  list-style: none;
}
.row {
  display: flex;
  align-items: center;
  gap: var(--sp-2);
  min-height: var(--h-row);
  padding-right: var(--sp-2);
  border-radius: var(--r-md);
}
.row.unread {
  background: var(--primary-tint);
}
.main {
  display: flex;
  flex: 1;
  align-items: center;
  gap: var(--sp-3);
  min-width: 0;
  min-height: var(--h-row);
  padding: var(--sp-2) var(--sp-3);
  border-radius: var(--r-md);
  color: var(--text);
  text-align: left;
  transition: box-shadow var(--dur);
}
.main:hover {
  box-shadow: var(--elev-1);
}
.main:active {
  box-shadow: var(--inset);
}
.main:focus-visible {
  outline: var(--focus-w) solid var(--focus);
  outline-offset: calc(var(--focus-w) * -1);
}
.tone {
  flex: none;
  width: calc(var(--h-control-sm) * 0.55);
  height: calc(var(--h-control-sm) * 0.55);
  color: var(--tone-ic);
}
.content {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
  overflow-wrap: anywhere;
  font-size: var(--fs-sm);
}
.unread .title {
  font-weight: var(--fw-strong);
}
.time {
  color: var(--text-2);
  text-align: left;
  font-size: var(--fs-xs);
}
.dot {
  flex: none;
  width: var(--sp-2);
  height: var(--sp-2);
  border-radius: var(--r-pill);
  background: var(--link);
}
.drop {
  flex: none;
}
.empty {
  padding: var(--sp-4);
  color: var(--text-2);
  text-align: center;
}
</style>
