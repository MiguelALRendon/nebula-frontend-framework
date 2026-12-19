<script setup lang="ts">
import { onMounted, provide, ref } from 'vue'
import NebulaButton from '../NebulaButton.vue'
import { useI18n } from '../../utils/i18n'
import { NEBULA_SHELL, useShell } from '../../utils/shell/context'
import { useModalFocus } from '../../utils/useModalFocus'

const emit = defineEmits<{ close: [] }>()

const i18n = useI18n()
const dialog = ref<HTMLElement>()
const shell = useShell()
if (shell) provide(NEBULA_SHELL, { ...shell, floating: ref(true) })

const { zIndex, onScrimClick } = useModalFocus(
  () => true,
  dialog,
  () => emit('close'),
)
onMounted(() => dialog.value!.focus())
</script>

<template>
  <Teleport to="body">
    <div class="drawer-layer" data-modal-layer :style="{ zIndex: zIndex(1) }">
      <Transition name="fade" appear>
        <div class="scrim drawer-scrim" @click="onScrimClick" />
      </Transition>
      <Transition name="pop" appear>
        <div ref="dialog" class="glass drawer-panel" role="dialog" aria-modal="true" tabindex="-1" :aria-label="i18n.t('nebula.appcontainer.navigation')">
          <NebulaButton class="drawer-close" icon="close" variant="bordered" size="sm" :label="i18n.t('nebula.appcontainer.close')" @click="emit('close')" />
          <div class="drawer-body"><slot /></div>
        </div>
      </Transition>
    </div>
  </Teleport>
</template>

<style scoped src="../../styles/scrim.css"></style>

<style scoped>
.drawer-layer {
  position: fixed;
  inset: 0;
}
.drawer-panel {
  position: absolute;
  inset-block: var(--sp-3);
  inset-inline-start: var(--sp-3);
  display: flex;
  flex-direction: column;
  gap: var(--sp-2);
  width: min(var(--shell-drawer-w), calc(100% - var(--sp-6)));
  padding: var(--sp-2);
  border-radius: var(--r-card);
  background: var(--glass-bg-strong);
  color: var(--text);
  transform-origin: top left;
}
.drawer-close {
  align-self: flex-end;
}
.drawer-body {
  flex: 1;
  min-height: 0;
}
</style>
