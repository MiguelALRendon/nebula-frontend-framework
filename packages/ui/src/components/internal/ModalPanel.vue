<script setup lang="ts">
import { onMounted, ref, useId } from 'vue'
import { useModalFocus } from '../../utils/useModalFocus'

defineProps<{ size: 'full' | 'popup'; title: string }>()
const emit = defineEmits<{ close: [] }>()

const titleId = useId()
const dialog = ref<HTMLElement>()

const { level } = useModalFocus(
  () => true,
  dialog,
  () => emit('close'),
)
onMounted(() => dialog.value!.focus())
</script>

<template>
  <Teleport to="body">
    <div class="panel-layer" data-modal-layer :class="size" :style="{ zIndex: `calc(var(--z-modal) + ${level * 2 + 1})` }">
      <Transition name="pop" appear>
        <div ref="dialog" class="modal-panel" role="dialog" aria-modal="true" tabindex="-1" :aria-labelledby="titleId">
          <h2 :id="titleId" class="title">{{ title }}</h2>
          <div class="body"><slot /></div>
          <footer class="foot"><slot name="footer" /></footer>
        </div>
      </Transition>
    </div>
  </Teleport>
</template>

<style scoped>
.panel-layer {
  position: fixed;
  inset: 0;
  display: grid;
  grid-template: minmax(0, 1fr) / minmax(0, 1fr);
  place-items: center;
  background: var(--scrim);
  backdrop-filter: blur(var(--scrim-blur));
  -webkit-backdrop-filter: blur(var(--scrim-blur));
}
.modal-panel {
  display: flex;
  flex-direction: column;
  max-width: 100%;
  max-height: 100%;
  min-height: 0;
  outline: 0;
  background: var(--bg);
  color: var(--text);
}
.popup {
  padding: var(--sp-4);
}
.popup .modal-panel {
  width: var(--window-w-lg);
  border-radius: var(--r-card);
  box-shadow: var(--modal-shadow);
}
.full .modal-panel {
  width: 100%;
  height: 100%;
}
.title {
  padding: var(--sp-4) var(--sp-5) var(--sp-2);
  font-size: var(--fs-xl);
}
.body {
  flex: 1;
  min-height: 0;
  overflow: auto;
  padding: var(--sp-3) var(--sp-4);
}
.foot {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: var(--sp-3);
  padding: var(--sp-3) var(--sp-4) var(--sp-4);
}
</style>
