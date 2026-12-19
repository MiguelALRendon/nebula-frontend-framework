<script setup lang="ts">
import { computed, ref, useId, useModel, watch } from 'vue'
import NebulaButton from './NebulaButton.vue'
import NebulaSelect from './NebulaSelect.vue'
import { useI18n } from '../utils/i18n'
import { clampPage, MIN_ROWS_FOR_PAGING, pageCount, pageItems } from '../utils/pageRange'
import { formatNumber } from '../utils/region'

const props = withDefaults(
  defineProps<{
    total: number
    page?: number
    pageSize?: number
    pageSizeOptions?: number[]
    jump?: boolean
    region?: string
  }>(),
  { page: 1, pageSize: 5, pageSizeOptions: () => [5, 8, 12] },
)
const emit = defineEmits<{
  'update:page': [page: number]
  'update:pageSize': [size: number]
}>()

const i18n = useI18n()
const jumpId = useId()
const page = useModel(props, 'page')
const pageSize = useModel(props, 'pageSize')
const draft = ref('')
const notice = ref('')
const nav = ref<HTMLElement | null>(null)
let stepped: 'previous' | 'next' | null = null

const rows = computed(() => (props.total > 0 ? Math.floor(props.total) : 0))
const size = computed(() => (pageSize.value >= 1 ? Math.floor(pageSize.value) : MIN_ROWS_FOR_PAGING))
const pages = computed(() => pageCount(rows.value, size.value))
const current = computed(() => clampPage(page.value, pages.value))
const items = computed(() => pageItems(current.value, pages.value))
const paged = computed(() => rows.value >= MIN_ROWS_FOR_PAGING)
const format = (value: number) => formatNumber(value, undefined, { region: props.region })
const sizes = computed(() =>
  props.pageSizeOptions.includes(size.value) ? props.pageSizeOptions : [...props.pageSizeOptions, size.value].sort((a, b) => a - b),
)
const sizeOptions = computed(() =>
  sizes.value.map((option) => ({ value: String(option), label: i18n.t('nebula.pagination.pageSizeOption', { n: format(option) }) })),
)
const summary = computed(() => {
  const total = format(rows.value)
  if (!paged.value) return i18n.t('nebula.pagination.count', { shown: total, total })
  const from = (current.value - 1) * size.value + 1
  const to = Math.min(rows.value, current.value * size.value)
  return i18n.t('nebula.pagination.range', { from: format(from), to: format(to), total })
})

watch(
  [rows, size],
  () => {
    notice.value = ''
    if (rows.value > 0 && page.value !== current.value) page.value = current.value
  },
  { immediate: true },
)

function goTo(target: number) {
  notice.value = ''
  const next = clampPage(target, pages.value)
  if (next !== current.value) page.value = next
}
function step(way: 'previous' | 'next') {
  stepped = way
  goTo(current.value + (way === 'next' ? 1 : -1))
}
watch(
  current,
  () => {
    const used = stepped && nav.value?.querySelector<HTMLButtonElement>(`.${stepped}`)
    stepped = null
    if (!used || !used.disabled) return
    const active = document.activeElement
    if (active === used || active === document.body) nav.value!.querySelector<HTMLElement>('.page.on')?.focus()
  },
  { flush: 'post' },
)
function chooseSize(value: string) {
  pageSize.value = Number(value)
  page.value = 1
}
function submitJump() {
  const text = draft.value.trim()
  notice.value = ''
  if (!text) return
  if (!/^-?\d+$/.test(text)) {
    notice.value = i18n.t('nebula.pagination.invalid', { pages: format(pages.value) })
    return
  }
  const wanted = Number(text)
  const next = clampPage(wanted, pages.value)
  goTo(next)
  draft.value = String(next)
  if (next !== wanted) notice.value = i18n.t('nebula.pagination.clamped', { pages: format(pages.value), page: format(next) })
}
</script>

<template>
  <div class="n-pagination">
    <p class="summary" role="status">{{ summary }}</p>
    <template v-if="paged">
      <div class="size">
        <NebulaSelect :model-value="String(size)" :options="sizeOptions" :label="i18n.t('nebula.pagination.pageSize')" @update:model-value="chooseSize" />
      </div>
      <nav ref="nav" class="pages" :aria-label="i18n.t('nebula.pagination.label')">
        <NebulaButton
          class="previous"
          variant="bordered"
          size="sm"
          icon="left"
          :label="i18n.t('nebula.pagination.previous')"
          :disabled="current === 1"
          @click="step('previous')"
        />
        <ul>
          <li v-for="item in items" :key="item">
            <span v-if="typeof item !== 'number'" class="gap" aria-hidden="true">…</span>
            <button
              v-else
              type="button"
              class="page"
              :class="{ on: item === current }"
              :aria-current="item === current ? 'page' : undefined"
              :aria-label="i18n.t('nebula.pagination.page', { page: format(item) })"
              @click="goTo(item)"
            >
              {{ format(item) }}
            </button>
          </li>
        </ul>
        <NebulaButton
          class="next"
          variant="bordered"
          size="sm"
          icon="right"
          :label="i18n.t('nebula.pagination.next')"
          :disabled="current === pages"
          @click="step('next')"
        />
      </nav>
      <div v-if="jump" class="jump">
        <label :for="jumpId">{{ i18n.t('nebula.pagination.jump') }}</label>
        <input :id="jumpId" v-model="draft" type="text" inputmode="numeric" autocomplete="off" @keydown.enter.prevent="submitJump" />
        <span class="notice" role="status">{{ notice }}</span>
      </div>
    </template>
  </div>
</template>

<style scoped>
.n-pagination {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--sp-3) var(--sp-4);
  min-width: 0;
  color: var(--text);
  font-size: var(--fs-sm);
  font-variant-numeric: tabular-nums;
}
.summary {
  margin: 0;
  color: var(--text-2);
}
.size {
  min-width: 11rem;
}
.pages,
ul {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--sp-2);
}
ul {
  margin: 0;
  padding: 0;
  list-style: none;
}
.page,
.gap {
  display: inline-grid;
  place-items: center;
  min-width: var(--h-control-sm);
  height: var(--h-control-sm);
  padding: 0 var(--sp-2);
}
.page {
  min-height: var(--tap);
  border-radius: var(--r-pill);
  background: var(--surface);
  color: var(--text);
  font-weight: var(--fw-strong);
  box-shadow: var(--elev-1), var(--ring-primary);
  transition:
    box-shadow var(--dur),
    background var(--dur);
}
.page:hover {
  box-shadow: var(--elev-2-hover), var(--ring-primary);
}
.page:active {
  box-shadow: var(--inset-deep), var(--ring-primary);
}
.page.on {
  background: var(--primary-tint);
  color: var(--text);
  box-shadow: var(--inset), var(--ring-primary);
}
.jump {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--sp-2);
}
input {
  width: 5rem;
  height: var(--h-control-sm);
  min-height: var(--tap);
  padding: 0 var(--sp-3);
  border: 0;
  border-radius: var(--r-pill);
  background: var(--surface);
  color: var(--text);
  font: inherit;
  font-variant-numeric: tabular-nums;
  box-shadow: var(--inset), var(--ring-primary);
}
input:focus-visible {
  outline: var(--focus-w) solid var(--focus);
  outline-offset: var(--focus-off);
}
.notice {
  color: var(--text-2);
}
</style>
