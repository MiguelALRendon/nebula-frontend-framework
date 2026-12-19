<script setup lang="ts">
import { computed, nextTick, ref, useModel } from 'vue'
import QueryGroupEditor from './internal/QueryGroupEditor.vue'
import ModalPanel from './internal/ModalPanel.vue'
import NebulaButton from './NebulaButton.vue'
import { useI18n } from '../utils/i18n'
import { describeQuery, freshId, type QueryField, type QueryGroup } from '../utils/queryTree'
import { formatDate, formatNumber } from '../utils/region'
import { tabStops } from '../utils/trapTab'
import { usePanelSize } from '../utils/usePanelSize'

const props = withDefaults(defineProps<{ modelValue: QueryGroup; fields: QueryField[]; maxDepth?: number; region?: string }>(), { maxDepth: 4 })
const emit = defineEmits<{ 'update:modelValue': [query: QueryGroup] }>()

const i18n = useI18n()
const query = useModel(props, 'modelValue')
const root = ref<HTMLElement | null>(null)
const draft = ref<QueryGroup | null>(null)
const panelSize = usePanelSize(root)
const summary = computed(() =>
  describeQuery(query.value, props.fields, {
    combinator: (combinator) => i18n.t(`nebula.querybuilder.${combinator}`),
    operator: (operator) => i18n.t(`nebula.querybuilder.op.${operator}`),
    value: (field, value) => {
      if (field.type === 'enum') return field.options?.find((option) => option.value === value)?.label ?? String(value)
      if (field.type === 'date')
        return formatDate(value, { day: 'numeric', month: 'long', year: 'numeric' }, { region: props.region, lang: i18n.locale }) || String(value)
      return typeof value === 'number' ? formatNumber(value, { maximumFractionDigits: 20 }, { region: props.region }) : value
    },
    emptyValue: i18n.t('nebula.querybuilder.emptyValue'),
    emptyGroup: i18n.t('nebula.querybuilder.noConditions'),
  }),
)

const createId = (prefix: string) => freshId(draft.value ?? query.value, prefix)

function openPanel() {
  draft.value = query.value
}
async function closePanel() {
  draft.value = null
  await nextTick()
  if (document.activeElement === document.body) tabStops(root.value!)[0]?.focus()
}
function apply() {
  query.value = draft.value!
  void closePanel()
}
</script>

<template>
  <div ref="root" class="n-query" role="group" :aria-label="i18n.t('nebula.querybuilder.label')">
    <div v-if="panelSize || draft" class="summary">
      <p class="text">{{ summary }}</p>
      <NebulaButton class="edit" variant="bordered" size="sm" icon="edit" aria-haspopup="dialog" @click="openPanel">{{
        i18n.t('nebula.querybuilder.edit')
      }}</NebulaButton>
    </div>
    <QueryGroupEditor
      v-else
      :group="query"
      path="1"
      :fields="fields"
      :max-depth="maxDepth"
      :region="region"
      :create-id="createId"
      @update:group="query = $event"
    />
    <ModalPanel v-if="draft" :size="panelSize ?? 'popup'" :title="i18n.t('nebula.querybuilder.edit')" @close="closePanel">
      <QueryGroupEditor :group="draft" path="1" :fields="fields" :max-depth="maxDepth" :region="region" :create-id="createId" @update:group="draft = $event" />
      <template #footer>
        <NebulaButton class="cancel" variant="bordered" size="sm" @click="closePanel">{{ i18n.t('nebula.common.cancel') }}</NebulaButton>
        <NebulaButton class="apply" size="sm" @click="apply">{{ i18n.t('nebula.querybuilder.apply') }}</NebulaButton>
      </template>
    </ModalPanel>
  </div>
</template>

<style scoped>
.n-query {
  width: 100%;
  min-width: 0;
  color: var(--text);
}
.summary {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--sp-3);
  padding: var(--sp-4);
  border-radius: var(--r-card);
  background: var(--card);
  box-shadow: var(--card-shadow);
}
.text {
  flex: 1 1 10rem;
  min-width: 0;
  overflow-wrap: anywhere;
  font-size: var(--fs-sm);
}
</style>
