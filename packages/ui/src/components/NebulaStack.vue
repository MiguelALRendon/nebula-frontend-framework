<script setup lang="ts">
import { computed, type CSSProperties } from 'vue'
import { spaceVar } from '../utils/spacing'

type Align = 'start' | 'center' | 'end' | 'stretch' | 'baseline'
type Justify = 'start' | 'center' | 'end' | 'between' | 'around' | 'evenly'

const props = withDefaults(defineProps<{ direction?: 'vertical' | 'horizontal'; gap?: number; align?: Align; justify?: Justify; wrap?: boolean }>(), {
  direction: 'vertical',
  gap: 4,
})

const ALIGN: Record<Align, string> = { start: 'flex-start', center: 'center', end: 'flex-end', stretch: 'stretch', baseline: 'baseline' }
const JUSTIFY: Record<Justify, string> = {
  start: 'flex-start',
  center: 'center',
  end: 'flex-end',
  between: 'space-between',
  around: 'space-around',
  evenly: 'space-evenly',
}

const style = computed<CSSProperties>(() => ({
  flexDirection: props.direction === 'horizontal' ? 'row' : 'column',
  gap: spaceVar(props.gap),
  alignItems: props.align && Object.hasOwn(ALIGN, props.align) ? ALIGN[props.align] : undefined,
  justifyContent: props.justify && Object.hasOwn(JUSTIFY, props.justify) ? JUSTIFY[props.justify] : undefined,
  flexWrap: props.wrap ? 'wrap' : 'nowrap',
}))
</script>

<template>
  <div class="stack" :style="style"><slot /></div>
</template>

<style scoped>
.stack {
  overflow-wrap: anywhere;
  display: flex;
  min-width: 0;
}
.stack > :deep(*) {
  min-width: 0;
}
</style>
