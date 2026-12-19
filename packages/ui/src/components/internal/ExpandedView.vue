<script setup lang="ts">
import { useI18n } from '../../utils/i18n'
import type { PanelSize } from '../../utils/usePanelSize'
import NebulaButton from '../NebulaButton.vue'
import NebulaDialog from '../NebulaDialog.vue'
import ModalPanel from './ModalPanel.vue'

defineProps<{ open: boolean; size: PanelSize; title: string }>()
const emit = defineEmits<{ close: [] }>()
const i18n = useI18n()
</script>

<template>
  <NebulaDialog v-if="size === 'popup'" :model-value="open" :title="title" @update:model-value="emit('close')">
    <slot />
  </NebulaDialog>
  <ModalPanel v-else-if="open" size="full" :title="title" @close="emit('close')">
    <slot />
    <template #footer>
      <NebulaButton class="close" variant="bordered" size="sm" @click="emit('close')">{{ i18n.t('nebula.common.close') }}</NebulaButton>
    </template>
  </ModalPanel>
</template>
