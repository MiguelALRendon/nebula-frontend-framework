<script setup lang="ts">
import { ref } from 'vue'
import NebulaButton from './NebulaButton.vue'
import type { IconName } from '../icons'
import type { MenuItem } from '../stores/menu'
import { useI18n } from '../utils/i18n'
import { useAnchoredMenu } from '../utils/useAnchoredMenu'

const props = withDefaults(
  defineProps<{
    items: MenuItem[]
    label: string
    icon?: IconName
    disabled?: boolean
    variant?: 'filled' | 'bordered'
  }>(),
  { icon: undefined, variant: 'filled' },
)
const emit = defineEmits<{ click: [event: MouseEvent] }>()

const i18n = useI18n()
const group = ref<HTMLElement | null>(null)
const more = ref<InstanceType<typeof NebulaButton> | null>(null)
const element = () => more.value?.$el as HTMLElement | undefined
const { open, press, reveal } = useAnchoredMenu(element, () => ({ items: props.items, align: 'right', frame: group.value }))
</script>

<template>
  <div ref="group" class="n-split" role="group" :aria-label="props.label">
    <NebulaButton class="sb-main" :variant="props.variant" :icon="props.icon" :disabled="props.disabled" @click="emit('click', $event)">
      {{ props.label }}
    </NebulaButton>
    <NebulaButton
      ref="more"
      class="sb-more"
      :variant="props.variant"
      icon="down"
      :label="i18n.t('nebula.nebulasplitbutton.more')"
      :disabled="props.disabled"
      aria-haspopup="menu"
      :aria-expanded="open"
      @click="press"
      @keydown.down.prevent="reveal"
    />
  </div>
</template>

<style scoped>
.n-split {
  display: inline-flex;
  align-items: center;
  gap: var(--sp-3);
  max-width: 100%;
}
.n-split .sb-main {
  height: auto;
  min-width: 0;
  min-height: var(--h);
  padding-block: var(--sp-2);
  white-space: normal;
}
.sb-main :deep(.btn-label) {
  min-width: 0;
  overflow-wrap: anywhere;
}
.n-split .sb-more {
  flex: none;
}
</style>
