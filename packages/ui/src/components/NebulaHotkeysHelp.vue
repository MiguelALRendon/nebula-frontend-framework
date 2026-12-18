<script setup lang="ts">
import { computed } from 'vue'
import NebulaDialog from './NebulaDialog.vue'
import NebulaKbd from './NebulaKbd.vue'
import { listHotkeys, type Hotkey } from '../utils/hotkeys'
import { useI18n } from '../utils/i18n'
import { splitKeys } from '../utils/kbd'

const props = defineProps<{ modelValue: boolean; items?: Hotkey[]; scope?: string; title?: string }>()
const emit = defineEmits<{ 'update:modelValue': [value: boolean] }>()

const i18n = useI18n()
const heading = computed(() => props.title || i18n.t('nebula.hotkeys.title'))
const groups = computed(() => {
  const byScope = new Map<string, Hotkey[]>([['', []]])
  for (const hotkey of (props.items ?? listHotkeys(props.scope)).filter((entry) => entry.keys.trim())) {
    const scope = hotkey.scope ?? ''
    byScope.set(scope, [...(byScope.get(scope) ?? []), hotkey])
  }
  return [...byScope].filter(([, hotkeys]) => hotkeys.length)
})
</script>

<template>
  <NebulaDialog :model-value="modelValue" :title="heading" @update:model-value="emit('update:modelValue', $event)">
    <div class="hotkeys" role="group" tabindex="0" :aria-label="heading">
      <p v-if="!groups.length" class="hotkeys-empty">{{ i18n.t('nebula.hotkeys.empty') }}</p>
      <section v-for="[scope, hotkeys] in groups" :key="scope">
        <h4 v-if="scope" class="hotkeys-scope">{{ scope }}</h4>
        <dl class="hotkeys-list">
          <div v-for="(hotkey, index) in hotkeys" :key="index" class="hotkeys-row">
            <dt class="hotkeys-keys"><NebulaKbd :keys="splitKeys(hotkey.keys)" /></dt>
            <dd class="hotkeys-label">{{ hotkey.label }}</dd>
          </div>
        </dl>
      </section>
    </div>
  </NebulaDialog>
</template>

<style scoped>
.hotkeys {
  display: flex;
  flex-direction: column;
  gap: var(--sp-5);
  max-height: 50vh;
  overflow-y: auto;
  padding: var(--sp-1);
}
.hotkeys-scope {
  margin-bottom: var(--sp-2);
  font-size: var(--fs-lg);
}
.hotkeys-list {
  display: flex;
  flex-direction: column;
  gap: var(--sp-3);
  margin: 0;
}
.hotkeys-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--sp-2) var(--sp-4);
}
.hotkeys-keys {
  min-width: 0;
}
.hotkeys-label {
  flex: 1;
  min-width: 0;
  margin: 0;
  text-align: right;
}
</style>
