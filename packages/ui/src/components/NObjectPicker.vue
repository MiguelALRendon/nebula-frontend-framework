<script setup lang="ts">
import { computed, ref, useId, watch } from 'vue'
import NModal from './NModal.vue'
import NButton from './NButton.vue'
import NCheckbox from './NCheckbox.vue'
import NIcon from './NIcon.vue'
import NAvatar from './NAvatar.vue'
import type { IconName } from '../icons/index'
import { useI18n } from '../utils/i18n'

/* Selección de objetos (§10.7): el campo abre una ventana flotante con una lista buscable. */
export interface PickItem { id: string; title: string; sub?: string; avatar?: { name: string; hue?: number }; meta?: string }
const props = defineProps<{ modelValue: string[]; items: PickItem[]; label?: string; title: string; icon?: IconName; placeholder?: string; multiple?: boolean; required?: boolean; error?: string }>()
const emit = defineEmits<{ 'update:modelValue': [v: string[]] }>()
const id = useId()
const i18n = useI18n()
const open = ref(false)
const q = ref('')
const draft = ref<string[]>([])
watch(open, (o) => { if (o) { draft.value = [...props.modelValue]; q.value = '' } })
const shown = computed(() => props.items.filter((i) => (i.title + (i.sub ?? '') + i.id).toLowerCase().includes(q.value.toLowerCase())))
const chosen = computed(() => props.items.filter((i) => props.modelValue.includes(i.id)))
const tog = (i: string) => { if (props.multiple) draft.value = draft.value.includes(i) ? draft.value.filter((x) => x !== i) : [...draft.value, i]; else draft.value = [i] }
function apply() { emit('update:modelValue', draft.value); open.value = false }
const remove = (i: string) => emit('update:modelValue', props.modelValue.filter((x) => x !== i))
</script>

<template>
  <div class="field" :class="{ sunk: chosen.length, err: !!error }">
    <label v-if="label" :for="id" class="label">{{ label }}<span v-if="required" class="req" aria-hidden="true"> *</span></label>
    <div class="control">
      <div class="chips">
        <span v-for="c in chosen" :key="c.id" class="chip"><NAvatar v-if="c.avatar" :name="c.avatar.name" :hue="c.avatar.hue" :size="22" />{{ c.title }}<button type="button" :aria-label="i18n.t('nebula.objectpicker.remove', { label: c.title })" @click="remove(c.id)"><NIcon name="close" :size="12" :stroke="3" /></button></span>
        <span v-if="!chosen.length" class="ph">{{ placeholder ?? i18n.t('nebula.objectpicker.none') }}</span>
      </div>
      <NButton :id="id" type="button" size="sm" variant="bordered" :icon="icon ?? 'search'" :label="i18n.t('nebula.objectpicker.choose', { label: label ?? title })" @click="open = true" />
    </div>
    <p class="msg" :class="{ e: error }" :role="error ? 'alert' : undefined"><template v-if="error"><NIcon name="warning" :size="14" filled />{{ error }}</template></p>

    <NModal v-model="open" :title="title" :width="620" floating>
      <div class="pk">
        <div class="search"><NIcon name="search" :size="18" /><input v-model="q" type="search" :placeholder="i18n.t('nebula.objectpicker.search')" :aria-label="i18n.t('nebula.objectpicker.searchLabel')" data-autofocus /></div>
        <ul class="list" role="listbox" :aria-multiselectable="multiple">
          <li v-for="i in shown" :key="i.id" role="option" :aria-selected="draft.includes(i.id)" :class="{ on: draft.includes(i.id) }" @click="tog(i.id)">
            <NCheckbox :model-value="draft.includes(i.id)" :label="i.title" @update:model-value="tog(i.id)" />
            <NAvatar v-if="i.avatar" :name="i.avatar.name" :hue="i.avatar.hue" :size="34" />
            <div class="grow"><b>{{ i.title }}</b><small>{{ i.sub }}</small></div>
            <span v-if="i.meta" class="mono meta">{{ i.meta }}</span>
          </li>
          <li v-if="!shown.length" class="none">{{ i18n.t('nebula.objectpicker.noMatches', { query: q }) }}</li>
        </ul>
        <p class="faint foot">{{ i18n.t(draft.length === 1 ? 'nebula.objectpicker.selectedOne' : 'nebula.objectpicker.selectedMany', { count: draft.length }) }}</p>
      </div>
      <template #footer><NButton variant="bordered" @click="open = false">{{ i18n.t('nebula.common.cancel') }}</NButton><NButton icon="check" @click="apply">{{ i18n.t('nebula.objectpicker.apply') }}</NButton></template>
    </NModal>
  </div>
</template>

<style scoped>
.field { display: flex; flex-direction: column; gap: var(--sp-2); min-width: 0; }
.label { font-size: var(--fs-sm); font-weight: 600; color: var(--text-2); padding-left: var(--sp-4); } .req { color: var(--error-ic); }
.control { display: flex; align-items: center; gap: var(--sp-2); min-height: var(--h-control); padding: 4px 4px 4px var(--sp-4); border-radius: var(--r-md); background: var(--surface); box-shadow: var(--elev-1); transition: box-shadow var(--dur); }
.sunk .control { box-shadow: var(--inset); } .err .control { box-shadow: var(--inset), 0 0 0 2px var(--error-em); animation: shake 320ms var(--ease-out); }
.chips { flex: 1; display: flex; flex-wrap: wrap; gap: 6px; min-width: 0; padding: 4px 0; } .ph { color: var(--text-3); }
.chip { display: inline-flex; align-items: center; gap: 6px; padding: 3px 6px 3px 4px; border-radius: var(--r-pill); background: var(--primary-tint); font-size: var(--fs-sm); font-weight: 560; animation: pop 360ms var(--ease-spring); } .chip:not(:has(.avatar)) { padding-left: 12px; }
.chip button { flex: none; width: var(--tap); height: var(--tap); border-radius: 50%; display: grid; place-items: center; color: var(--text-2); } .chip button:hover { background: var(--glass-hover); color: var(--error-ic); }
.msg { display: flex; align-items: center; gap: 6px; padding-left: var(--sp-4); font-size: var(--fs-xs); color: var(--error-fg); font-weight: 560; margin-top: -2px; } .msg:empty { display: none; } .msg .n-icon { color: var(--error-ic); }
.pk { display: flex; flex-direction: column; gap: var(--sp-4); }
.search { display: flex; align-items: center; gap: 10px; height: 46px; padding: 0 var(--sp-4); border-radius: var(--r-pill); background: var(--surface); box-shadow: var(--inset); color: var(--text-3); } .search:focus-within { box-shadow: var(--inset), 0 0 0 2px var(--focus); }
.search input { flex: 1; border: 0; outline: 0; background: none; color: var(--text); }
.list { max-height: 340px; overflow: auto; display: flex; flex-direction: column; gap: 2px; padding: 2px; }
.list li { display: flex; align-items: center; gap: 12px; padding: 10px 12px; border-radius: 20px; cursor: pointer; } .list li:hover { background: var(--glass-hover); }
.list li.on { background: var(--selected-bg); box-shadow: var(--selected-glow); } .grow { flex: 1; min-width: 0; display: flex; flex-direction: column; } small { color: var(--text-3); font-size: var(--fs-xs); } .meta { font-size: var(--fs-xs); color: var(--text-3); }
.none { color: var(--text-2); justify-content: center; } .foot { font-size: var(--fs-xs); }
</style>
