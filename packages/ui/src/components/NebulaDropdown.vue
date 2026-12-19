<script lang="ts">
export type { MenuItem } from '../stores/menu'
</script>

<script setup lang="ts">
import { computed, ref, useSlots } from 'vue'
import NebulaButton from './NebulaButton.vue'
import NebulaIcon from './NebulaIcon.vue'
import type { IconName } from '../icons'
import type { MenuItem } from '../stores/menu'
import { useI18n } from '../utils/i18n'
import { useAnchoredMenu } from '../utils/useAnchoredMenu'

const props = withDefaults(
  defineProps<{
    items: MenuItem[]
    label?: string
    icon?: IconName
    align?: 'left' | 'right'
    disabled?: boolean
    title?: string
  }>(),
  { label: undefined, icon: undefined, align: 'left', title: undefined },
)

const i18n = useI18n()
const slots = useSlots()
const button = ref<InstanceType<typeof NebulaButton> | null>(null)
const element = () => button.value?.$el as HTMLElement | undefined
const { open, press, reveal } = useAnchoredMenu(element, () => ({ items: props.items, align: props.align, title: props.title }))
const iconOnly = computed(() => !props.label && !slots.default)
</script>

<template>
  <NebulaButton
    ref="button"
    class="n-dropdown"
    variant="bordered"
    :icon="iconOnly ? (props.icon ?? 'down') : props.icon"
    :label="iconOnly ? (props.title ?? i18n.t('nebula.nebuladropdown.label')) : undefined"
    :disabled="props.disabled"
    aria-haspopup="menu"
    :aria-expanded="open"
    @click="press"
    @keydown.down.prevent="reveal"
  >
    <template v-if="!iconOnly" #default>
      <slot>{{ props.label }}</slot>
      <NebulaIcon name="down" :size="16" class="dd-chevron" />
    </template>
  </NebulaButton>
</template>

<style scoped>
.n-dropdown:not(.round) {
  max-width: 100%;
  height: auto;
  min-width: 0;
  min-height: var(--h);
  padding-block: var(--sp-2);
  white-space: normal;
}
.n-dropdown :deep(.btn-label) {
  min-width: 0;
  overflow-wrap: anywhere;
}
.dd-chevron {
  margin-inline-start: var(--sp-2);
  vertical-align: middle;
}
</style>
