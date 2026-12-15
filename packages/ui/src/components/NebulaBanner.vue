<script setup lang="ts">
import { ref, watch } from 'vue'
import ToneNotice from './internal/ToneNotice.vue'
import { useI18n } from '../utils/i18n'
import type { NebulaTone } from '../utils/tones'

const props = withDefaults(defineProps<{ tone?: NebulaTone; modelValue?: boolean; dismissible?: boolean }>(), {
  tone: 'info',
  modelValue: undefined,
  dismissible: true,
})
const emit = defineEmits<{ 'update:modelValue': [visible: boolean]; dismiss: [] }>()
const i18n = useI18n()
const visible = ref(props.modelValue ?? true)

watch(
  () => props.modelValue,
  (value) => (visible.value = value ?? true),
)

function close(): void {
  visible.value = false
  emit('update:modelValue', false)
  emit('dismiss')
}
</script>

<template>
  <ToneNotice v-if="visible" class="banner" :tone="tone" :dismissible="dismissible" :dismiss-label="i18n.t('nebula.banner.dismiss')" @dismiss="close">
    <slot />
    <template v-if="$slots.action" #action><slot name="action" /></template>
  </ToneNotice>
</template>

<style scoped>
.banner {
  position: sticky;
  top: 0;
  z-index: var(--z-sticky);
  box-sizing: border-box;
  width: 100%;
  padding: var(--sp-2) var(--sp-4);
  background-color: var(--bg);
  background-image: linear-gradient(var(--tone-bg), var(--tone-bg));
}
.banner :deep(.body) {
  font-size: var(--fs-sm);
  font-weight: var(--fw-medium);
}
</style>
