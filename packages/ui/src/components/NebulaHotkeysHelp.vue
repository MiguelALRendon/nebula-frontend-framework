<script setup lang="ts">
import { computed } from 'vue'
import NebulaDialog from './NebulaDialog.vue'
import { listHotkeys, type Hotkey } from '../utils/hotkeys'
import { useI18n } from '../utils/i18n'

const MODIFIERS: Record<string, string> = {
  ctrl: 'nebula.hotkeys.ctrl',
  control: 'nebula.hotkeys.ctrl',
  shift: 'nebula.hotkeys.shift',
  mayus: 'nebula.hotkeys.shift',
  mayús: 'nebula.hotkeys.shift',
  alt: 'nebula.hotkeys.alt',
}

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

function partsOf(keys: string): string[] {
  return keys
    .split(/\s*\+\s*(?=\S)|\s+/)
    .filter(Boolean)
    .map((key) => (Object.hasOwn(MODIFIERS, key.toLowerCase()) ? i18n.t(MODIFIERS[key.toLowerCase()]) : key))
}
</script>

<template>
  <NebulaDialog :model-value="modelValue" :title="heading" @update:model-value="emit('update:modelValue', $event)">
    <div class="hotkeys" role="group" tabindex="0" :aria-label="heading">
      <p v-if="!groups.length" class="hotkeys-empty">{{ i18n.t('nebula.hotkeys.empty') }}</p>
      <section v-for="[scope, hotkeys] in groups" :key="scope">
        <h4 v-if="scope" class="hotkeys-scope">{{ scope }}</h4>
        <dl class="hotkeys-list">
          <div v-for="(hotkey, index) in hotkeys" :key="index" class="hotkeys-row">
            <dt class="hotkeys-keys">
              <kbd v-for="(part, order) in partsOf(hotkey.keys)" :key="order" class="hotkeys-key">{{ part }}</kbd>
            </dt>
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
  display: flex;
  flex-wrap: wrap;
  gap: var(--sp-1);
}
.hotkeys-key {
  min-width: var(--tap);
  padding: var(--sp-1) var(--sp-2);
  border-radius: var(--r-sm);
  background: var(--glass-hover);
  font-family: var(--font-mono);
  font-size: var(--fs-sm);
  text-align: center;
}
.hotkeys-label {
  flex: 1;
  min-width: 0;
  margin: 0;
  text-align: right;
}
</style>
