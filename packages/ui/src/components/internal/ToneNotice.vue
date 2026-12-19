<script setup lang="ts">
import { computed } from 'vue'
import NebulaButton from '../NebulaButton.vue'
import NebulaIcon from '../NebulaIcon.vue'
import { resolveTone, toneClass, toneIcon, toneRole, type NebulaTone } from '../../utils/tones'

const props = defineProps<{ tone: NebulaTone; dismissible?: boolean; dismissLabel: string }>()
const emit = defineEmits<{ dismiss: [] }>()
const icon = computed(() => toneIcon[resolveTone(props.tone)])
</script>

<template>
  <div class="notice" :class="toneClass(tone)" :role="toneRole(tone)">
    <NebulaIcon :name="icon" class="ic" />
    <div class="body"><slot /></div>
    <div v-if="$slots.action" class="action slot-buttons"><slot name="action" /></div>
    <NebulaButton v-if="dismissible" class="close" icon="close" size="sm" variant="bordered" :label="dismissLabel" @click="emit('dismiss')" />
  </div>
</template>

<style scoped src="../../styles/tones.css"></style>

<style scoped src="../../styles/slot-buttons.css"></style>

<style scoped>
.notice {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--sp-3);
  border-radius: var(--r-md);
  color: var(--tone-fg);
  box-shadow: var(--card-shadow);
}
.ic {
  flex: none;
  width: calc(var(--h-control-sm) * 0.6);
  height: calc(var(--h-control-sm) * 0.6);
  color: var(--tone-ic);
}
.body {
  flex: 1 1 calc(var(--h-control) * 3);
  min-width: 0;
  overflow-wrap: anywhere;
}
.action {
  display: flex;
  flex-wrap: wrap;
  gap: var(--sp-2);
  max-width: 100%;
}
.close {
  flex: none;
}
</style>
