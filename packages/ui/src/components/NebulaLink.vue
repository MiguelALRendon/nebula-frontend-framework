<script setup lang="ts">
import { computed, h, mergeProps, useSlots } from 'vue'
import NebulaIcon from './NebulaIcon.vue'
import { useI18n } from '../utils/i18n'
import { isOtherOrigin, isScriptHref } from '../utils/url'

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<{ href: string; external?: boolean; target?: string }>(), { external: undefined, target: undefined })

const i18n = useI18n()
const slots = useSlots()
const outside = computed(() => props.external ?? isOtherOrigin(props.href))
const newTab = computed(() => props.target?.toLowerCase() === '_blank')
const rel = (given: unknown): string | undefined => {
  const tokens = `${given ?? ''} ${newTab.value ? 'noopener noreferrer' : ''}`.split(/\s+/).filter(Boolean)
  return [...new Set(tokens)].join(' ') || undefined
}

const linkAttrs = (attrs: Record<string, unknown>) =>
  mergeProps(attrs, {
    class: 'n-link',
    href: isScriptHref(props.href) ? undefined : props.href,
    target: props.target,
    rel: rel(attrs.rel),
  })

const hidden = (key: string) => h('span', { class: 'sr-only' }, ` ${i18n.t(key)}`)

const Content = () => [
  slots.default?.(),
  outside.value ? h(NebulaIcon, { name: 'external', size: 14 }) : null,
  outside.value ? hidden('nebula.nebulalink.external') : null,
  newTab.value ? hidden('nebula.nebulalink.newTab') : null,
]
</script>

<template>
  <slot name="link" :attrs="linkAttrs($attrs)" :content="Content" :external="outside">
    <a v-bind="linkAttrs($attrs)"><Content /></a>
  </slot>
</template>

<style>
.n-link {
  position: relative;
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: var(--sp-1);
  min-width: var(--tap);
  min-height: var(--tap);
  border-radius: var(--r-sm);
  overflow-wrap: anywhere;
  color: var(--link-strong);
  text-decoration: underline;
  text-underline-offset: 0.2em;
}
.n-link:hover {
  text-decoration-thickness: 2px;
}
.n-link:active {
  box-shadow: var(--inset);
}
.n-link:focus-visible {
  outline: var(--focus-w) solid var(--focus);
  outline-offset: var(--focus-off);
}
</style>
