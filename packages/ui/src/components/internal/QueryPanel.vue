<script setup lang="ts">
import { onMounted, ref, useId } from 'vue'
import NButton from '../NButton.vue'
import { useI18n } from '../../utils/i18n'
import { useModalFocus } from '../../utils/useModalFocus'

defineProps<{ size: 'full' | 'popup'; title: string }>()
const emit = defineEmits<{ apply: []; cancel: [] }>()

const i18n = useI18n()
const titleId = useId()
const dialog = ref<HTMLElement>()

const { level } = useModalFocus(
  () => true,
  dialog,
  () => emit('cancel'),
)
onMounted(() => dialog.value!.focus())
</script>

<template>
  <Teleport to="body">
    <div class="query-layer" :class="size" :style="{ zIndex: `calc(var(--z-modal) + ${level * 2 + 1})` }">
      <Transition name="pop" appear>
        <div ref="dialog" class="query-panel" role="dialog" aria-modal="true" tabindex="-1" :aria-labelledby="titleId">
          <h2 :id="titleId" class="title">{{ title }}</h2>
          <div class="body"><slot /></div>
          <footer class="foot">
            <NButton class="cancel" variant="bordered" size="sm" @click="emit('cancel')">{{ i18n.t('nebula.common.cancel') }}</NButton>
            <NButton class="apply" size="sm" @click="emit('apply')">{{ i18n.t('nebula.querybuilder.apply') }}</NButton>
          </footer>
        </div>
      </Transition>
    </div>
  </Teleport>
</template>

<style scoped>
.query-layer {
  position: fixed;
  inset: 0;
  display: grid;
  grid-template: minmax(0, 1fr) / minmax(0, 1fr);
  place-items: center;
  background: var(--scrim);
  backdrop-filter: blur(var(--scrim-blur));
  -webkit-backdrop-filter: blur(var(--scrim-blur));
}
.query-panel {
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
.popup .query-panel {
  width: var(--window-w-lg);
  border-radius: var(--r-card);
  box-shadow: var(--modal-shadow);
}
.full .query-panel {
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
