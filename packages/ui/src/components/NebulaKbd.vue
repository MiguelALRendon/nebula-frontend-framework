<script setup lang="ts">
import { computed, useSlots } from 'vue'
import { useI18n } from '../utils/i18n'
import { specialKey } from '../utils/kbd'

const props = withDefaults(defineProps<{ keys?: string[]; separator?: string }>(), { separator: '+' })

const slots = useSlots()
const i18n = useI18n()
const parts = computed(() =>
  (Array.isArray(props.keys) ? props.keys : [])
    .filter((key): key is string => typeof key === 'string' && key.trim() !== '')
    .map((key) => {
      const special = specialKey(key)
      return special ? { text: i18n.t(`nebula.kbd.${special}`), spoken: i18n.t(`nebula.kbd.${special}Name`) } : { text: key, spoken: key }
    }),
)
const separator = computed(() => (typeof props.separator === 'string' && props.separator !== '' ? props.separator : '+'))
</script>

<template>
  <span v-if="slots.default" class="kbd-group"
    ><kbd class="key"><slot /></kbd
  ></span>
  <span v-else-if="parts.length" class="kbd-group">
    <template v-for="(part, index) in parts" :key="index">
      <span v-if="index > 0" class="sep"
        ><span aria-hidden="true">{{ separator }}</span
        ><span class="sr-only">{{ i18n.t('nebula.kbd.plus') }}</span></span
      >
      <kbd class="key"
        ><span aria-hidden="true">{{ part.text }}</span
        ><span class="sr-only">{{ part.spoken }}</span></kbd
      >
    </template>
  </span>
</template>

<style scoped>
.kbd-group {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--sp-1);
  max-width: 100%;
  vertical-align: middle;
}
.key {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  min-width: var(--sp-6);
  min-height: var(--h-control-sm);
  padding: 0 var(--sp-2);
  border-radius: var(--r-sm);
  background: var(--glass-hover);
  color: var(--text);
  font-family: var(--font-mono);
  font-size: var(--fs-sm);
  font-weight: var(--fw-medium);
  overflow-wrap: anywhere;
}
.sep {
  color: var(--text-2);
  font-size: var(--fs-sm);
}
</style>
