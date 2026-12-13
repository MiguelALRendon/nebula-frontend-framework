<script lang="ts">
export interface NebulaReadonlyFieldProps {
  label: string
  value?: string | number | Date | null
}
</script>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from '../utils/i18n'
import { formatDate, formatNumber } from '../utils/region'

const props = defineProps<NebulaReadonlyFieldProps>()
const i18n = useI18n()

const text = computed(() => {
  const value = props.value
  if (typeof value === 'number') return Number.isNaN(value) ? '' : formatNumber(value)
  if (value instanceof Date) return formatDate(value)
  return value ?? ''
})
const numeric = computed(() => typeof props.value === 'number' && text.value !== '')
</script>

<template>
  <dl class="n-field n-readonly">
    <dt class="n-field-label">{{ label }}</dt>
    <dd class="ro-value" :class="{ 'n-num': numeric, 'is-empty': !text }">{{ text || i18n.t('nebula.readonlyField.empty') }}</dd>
  </dl>
</template>

<style src="../styles/field-shell.css"></style>
<style scoped>
.n-readonly {
  margin: 0;
}
.ro-value {
  margin: 0;
  padding: var(--sp-2) var(--sp-4);
  color: var(--text);
  overflow-wrap: anywhere;
}
.ro-value.is-empty {
  color: var(--text-2);
}
</style>
