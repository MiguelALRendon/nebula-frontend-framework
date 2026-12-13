<script lang="ts">
export interface AnchorNavItem {
  id: string
  label: string
}
</script>

<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useI18n } from '../utils/i18n'
import { isPlainClick } from '../utils/pointer'
import { useReducedMotion } from '../utils/useReducedMotion'

const props = withDefaults(defineProps<{ items: AnchorNavItem[]; offset?: number }>(), { offset: 0 })

const i18n = useI18n()
const reduced = useReducedMotion()
const root = ref<HTMLElement | null>(null)
const active = ref<string>()
const visible = new Set<string>()
let chosen: string | undefined
let observer: IntersectionObserver | undefined
let watched: HTMLElement[] = []

const sections = () => props.items.flatMap((item) => document.getElementById(item.id) ?? [])

function scrollerOf(element: HTMLElement): Element {
  for (let node = element.parentElement; node && node !== document.body; node = node.parentElement) {
    if (node.scrollHeight > node.clientHeight && /auto|scroll/.test(getComputedStyle(node).overflowY)) return node
  }
  return document.documentElement
}

function lastAtEnd(): string | undefined {
  const last = watched.at(-1)
  if (!last) return undefined
  const { scrollTop, clientHeight, scrollHeight } = scrollerOf(last)
  return scrollTop > 0 && scrollTop + clientHeight >= scrollHeight - 1 ? last.id : undefined
}

function update(): void {
  active.value = chosen ?? lastAtEnd() ?? props.items.find((item) => visible.has(item.id))?.id ?? active.value
}

function track(entries: IntersectionObserverEntry[]): void {
  for (const entry of entries) {
    if (entry.isIntersecting) visible.add(entry.target.id)
    else visible.delete(entry.target.id)
  }
  update()
}

function observe(): void {
  if (!root.value) return
  observer?.disconnect()
  visible.clear()
  observer = new IntersectionObserver(track, { rootMargin: `${-props.offset - 1}px 0px 0px 0px` })
  watched = sections()
  for (const section of watched) observer.observe(section)
}

function mutated(records: MutationRecord[]): void {
  if (records.every((record) => root.value?.contains(record.target))) return
  const found = sections()
  if (found.length !== watched.length || found.some((section, at) => section !== watched[at])) observe()
}

const mutations = new MutationObserver(mutated)

function release(): void {
  chosen = undefined
}

const RELEASERS = ['wheel', 'touchmove', 'pointerdown', 'keydown']

function go(id: string, event: MouseEvent): void {
  const section = isPlainClick(event) ? document.getElementById(id) : null
  if (!section) return
  event.preventDefault()
  chosen = id
  active.value = id
  section.style.scrollMarginTop = `${props.offset}px`
  section.scrollIntoView({ behavior: reduced.value ? 'auto' : 'smooth' })
  if (!section.hasAttribute('tabindex')) section.setAttribute('tabindex', '-1')
  section.focus({ preventScroll: true })
  history.replaceState(history.state, '', `#${id}`)
}

const observeWhenRendered = () => nextTick(observe)

onMounted(() => {
  mutations.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['id'] })
  RELEASERS.forEach((type) => window.addEventListener(type, release, true))
  document.addEventListener('scroll', update, true)
  void observeWhenRendered()
})
watch(() => [props.offset, ...props.items.map((item) => item.id)], observeWhenRendered)
onBeforeUnmount(() => {
  observer?.disconnect()
  mutations.disconnect()
  RELEASERS.forEach((type) => window.removeEventListener(type, release, true))
  document.removeEventListener('scroll', update, true)
})
</script>

<template>
  <nav ref="root" class="n-anchor-nav" :aria-label="i18n.t('nebula.nebulaanchornav.label')" :style="{ '--an-top': `${props.offset}px` }">
    <ul>
      <li v-for="item in props.items" :key="item.id">
        <a class="an-link" :href="`#${item.id}`" :aria-current="item.id === active ? 'location' : undefined" @click="go(item.id, $event)">
          <span class="an-text">{{ item.label }}</span>
        </a>
      </li>
    </ul>
  </nav>
</template>

<style scoped>
.n-anchor-nav {
  position: sticky;
  top: var(--an-top);
  align-self: start;
  min-width: 0;
}
.n-anchor-nav ul {
  display: flex;
  flex-direction: column;
  gap: var(--sp-2);
}
.an-link {
  display: flex;
  align-items: center;
  min-width: var(--tap);
  min-height: var(--tap);
  padding: var(--sp-2) var(--sp-3);
  border-radius: var(--r-sm);
  overflow-wrap: anywhere;
  font-size: var(--fs-sm);
  font-weight: var(--fw-medium);
  color: var(--text-2);
  text-decoration: none;
}
.an-link:hover {
  text-decoration: underline;
}
.an-link:active {
  box-shadow: var(--inset);
}
.an-link[aria-current] {
  background: var(--card-sunken);
  color: var(--link-strong);
  font-weight: var(--fw-bold);
  box-shadow: var(--row-focus-mark);
}
</style>
