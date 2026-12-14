<script setup lang="ts">
import { computed, useId } from 'vue'
import NButton from './NButton.vue'
import NebulaDialog from './NebulaDialog.vue'
import NIcon from './NIcon.vue'
import { useI18n } from '../utils/i18n'
import { resolveTone, toneClass, toneIcon } from '../utils/tones'
import { useDialogHost } from '../utils/useDialogHost'

const i18n = useI18n()
const messageId = useId()
const { shown, open, answer } = useDialogHost('confirm')
const tone = computed(() => resolveTone(shown.value?.options.tone))
</script>

<template>
  <NebulaDialog
    v-if="shown"
    :key="shown.id"
    :model-value="open"
    :title="shown.options.title"
    :describedby="shown.options.message ? messageId : undefined"
    size="sm"
    @update:model-value="answer(false)"
  >
    <div class="confirm" :class="toneClass(tone)">
      <span class="badge"><NIcon :name="toneIcon[tone]" class="ic" /></span>
      <p v-if="shown.options.message" :id="messageId" class="message">{{ shown.options.message }}</p>
    </div>
    <template #footer>
      <NButton class="cancel" variant="bordered" data-autofocus @click="answer(false)">{{
        shown.options.cancelLabel ?? i18n.t('nebula.confirm.cancel')
      }}</NButton>
      <NButton class="accept" :danger="tone === 'error'" @click="answer(true)">{{ shown.options.confirmLabel ?? i18n.t('nebula.confirm.accept') }}</NButton>
    </template>
  </NebulaDialog>
</template>

<style scoped src="../styles/tones.css"></style>

<style scoped>
.confirm {
  display: flex;
  align-items: center;
  gap: var(--sp-4);
}
.badge {
  flex: none;
  display: grid;
  place-items: center;
  width: var(--h-control);
  height: var(--h-control);
  border-radius: var(--r-pill);
  background: var(--tone-bg);
  color: var(--tone-ic);
}
.ic {
  width: calc(var(--h-control-sm) * 0.6);
  height: calc(var(--h-control-sm) * 0.6);
}
.message {
  min-width: 0;
}
</style>
