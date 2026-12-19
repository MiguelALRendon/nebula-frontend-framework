<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import NebulaButton from '../NebulaButton.vue'
import NebulaDatePicker from '../NebulaDatePicker.vue'
import NebulaNumberInput from '../NebulaNumberInput.vue'
import NebulaField from '../NebulaField.vue'
import NebulaSegmented from '../NebulaSegmented.vue'
import NebulaSelect from '../NebulaSelect.vue'
import { useI18n } from '../../utils/i18n'
import {
  appendChild,
  fieldOf,
  isGroup,
  newCondition,
  newGroup,
  OPERATORS,
  removeChild,
  replaceChild,
  type QueryCombinator,
  type QueryCondition,
  type QueryField,
  type QueryGroup,
} from '../../utils/queryTree'

const props = defineProps<{
  group: QueryGroup
  path: string
  fields: QueryField[]
  maxDepth: number
  region?: string
  createId: (prefix: string) => string
}>()
const emit = defineEmits<{ 'update:group': [group: QueryGroup]; remove: [] }>()

const i18n = useI18n()
const list = ref<HTMLElement | null>(null)
const actions = ref<HTMLElement | null>(null)
let removed: { id: string; index: number } | null = null

const depth = computed(() => props.path.split('.').length)
const combinators = computed(() =>
  (['and', 'or'] as const).map((value) => {
    const label = i18n.t(`nebula.querybuilder.${value === 'and' ? 'all' : 'any'}`)
    return { value, label, textLabel: label }
  }),
)
const groupName = computed(() =>
  i18n.t('nebula.querybuilder.group', {
    n: props.path,
    combinator: combinators.value.find((option) => option.value === props.group.combinator)!.label,
  }),
)
const fieldOptions = computed(() => props.fields.map((field) => ({ value: field.key, label: field.label })))

const numberOf = (path: number) => `${props.path}.${path + 1}`
const operatorOptions = (condition: QueryCondition) =>
  OPERATORS[fieldOf(props.fields, condition.field).type].map((value) => ({ value, label: i18n.t(`nebula.querybuilder.op.${value}`) }))

function setCombinator(combinator: QueryCombinator) {
  emit('update:group', { ...props.group, combinator })
}
function update(condition: QueryCondition, patch: Partial<QueryCondition>) {
  emit('update:group', replaceChild(props.group, { ...condition, ...patch }))
}
function changeField(condition: QueryCondition, key: string) {
  if (key === condition.field) return
  emit('update:group', replaceChild(props.group, newCondition(condition.id, fieldOf(props.fields, key))))
}
function addCondition() {
  emit('update:group', appendChild(props.group, newCondition(props.createId('c'), props.fields[0])))
}
function addGroup() {
  emit('update:group', appendChild(props.group, newGroup(props.createId('g'))))
}
function replace(child: QueryGroup) {
  emit('update:group', replaceChild(props.group, child))
}
function remove(id: string) {
  removed = { id, index: props.group.children.findIndex((node) => node.id === id) }
  emit('update:group', removeChild(props.group, id))
}

watch(
  () => props.group.children.map((node) => node.id),
  (ids) => {
    if (!removed || ids.includes(removed.id)) return
    const next = list.value!.children[removed.index] ?? actions.value!
    removed = null
    next.querySelector<HTMLElement>('button:not(:disabled), input:not(:disabled)')?.focus()
  },
  { flush: 'post' },
)
</script>

<template>
  <div class="group" role="group" :aria-label="groupName">
    <div class="head">
      <NebulaSegmented
        class="combinator"
        variant="bordered"
        :model-value="group.combinator"
        :options="combinators"
        :label="i18n.t('nebula.querybuilder.combinator', { n: path })"
        @update:model-value="setCombinator"
      />
      <NebulaButton
        v-if="depth > 1"
        class="remove-group"
        variant="bordered"
        size="sm"
        icon="trash"
        :label="i18n.t('nebula.querybuilder.removeGroup', { n: path })"
        @click="emit('remove')"
      />
    </div>
    <div ref="list" class="children">
      <div v-for="(node, index) in group.children" :key="node.id" class="node">
        <QueryGroupEditor
          v-if="isGroup(node)"
          :group="node"
          :path="numberOf(index)"
          :fields="fields"
          :max-depth="maxDepth"
          :region="region"
          :create-id="createId"
          @update:group="replace"
          @remove="remove(node.id)"
        />
        <div v-else class="condition" role="group" :aria-label="i18n.t('nebula.querybuilder.condition', { n: numberOf(index) })">
          <div class="cell">
            <NebulaSelect
              class="subject"
              :model-value="node.field"
              :options="fieldOptions"
              :label="i18n.t('nebula.querybuilder.field')"
              @update:model-value="changeField(node, $event)"
            />
          </div>
          <div class="cell comparison">
            <NebulaSelect
              class="operator"
              :model-value="node.operator"
              :options="operatorOptions(node)"
              :label="i18n.t('nebula.querybuilder.operator')"
              @update:model-value="update(node, { operator: $event })"
            />
          </div>
          <div class="cell value">
            <NebulaNumberInput
              v-if="fieldOf(fields, node.field).type === 'number'"
              :model-value="typeof node.value === 'number' ? node.value : null"
              :label="i18n.t('nebula.querybuilder.value')"
              :region="region"
              @update:model-value="update(node, { value: $event })"
            />
            <NebulaSelect
              v-else-if="fieldOf(fields, node.field).type === 'enum'"
              :model-value="String(node.value ?? '')"
              :options="fieldOf(fields, node.field).options ?? []"
              :label="i18n.t('nebula.querybuilder.value')"
              @update:model-value="update(node, { value: $event })"
            />
            <NebulaDatePicker
              v-else-if="fieldOf(fields, node.field).type === 'date'"
              :model-value="String(node.value ?? '')"
              :label="i18n.t('nebula.querybuilder.value')"
              :region="region"
              @update:model-value="update(node, { value: $event || null })"
            />
            <NebulaField
              v-else
              :model-value="node.value ?? ''"
              :label="i18n.t('nebula.querybuilder.value')"
              @update:model-value="update(node, { value: $event })"
            />
          </div>
          <NebulaButton
            class="remove"
            variant="bordered"
            size="sm"
            icon="close"
            :label="i18n.t('nebula.querybuilder.removeCondition', { n: numberOf(index) })"
            @click="remove(node.id)"
          />
        </div>
      </div>
    </div>
    <div ref="actions" class="actions">
      <NebulaButton class="add-condition" variant="bordered" size="sm" icon="plus" :disabled="!fields.length" @click="addCondition">{{
        i18n.t('nebula.querybuilder.addCondition')
      }}</NebulaButton>
      <NebulaButton class="add-group" variant="bordered" size="sm" icon="plus" :disabled="depth >= maxDepth" @click="addGroup">{{
        i18n.t('nebula.querybuilder.addGroup')
      }}</NebulaButton>
    </div>
  </div>
</template>

<style scoped>
.group,
.children {
  display: flex;
  flex-direction: column;
  gap: var(--sp-3);
  min-width: 0;
}
.group {
  padding: var(--sp-3);
  border-radius: var(--r-md);
  background: var(--card);
  box-shadow: var(--card-shadow);
}
.children:empty {
  display: none;
}
.head,
.actions,
.condition {
  display: flex;
  flex-wrap: wrap;
  gap: var(--sp-2);
}
.head {
  align-items: center;
  justify-content: space-between;
}
.condition {
  align-items: flex-start;
}
.cell {
  flex: 1 1 9rem;
  min-width: 0;
}
.comparison {
  flex-basis: 14rem;
}
.remove {
  align-self: center;
}
</style>
