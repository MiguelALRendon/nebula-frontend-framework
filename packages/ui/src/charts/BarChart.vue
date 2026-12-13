<script setup lang="ts">
import { computed } from 'vue'
const props = defineProps<{ labels: string[]; a: number[]; b?: number[]; aName: string; bName?: string; height?: number }>()
const max = computed(() => Math.max(...props.a, ...(props.b ?? [0])))
</script>

<template>
  <div class="bars" :style="{ height: (height ?? 190) + 'px' }" role="img" :aria-label="`Barras: ${aName}${bName ? ' y ' + bName : ''}`">
    <div v-for="(l, i) in labels" :key="l" class="col">
      <div class="pair">
        <span class="bar a" :style="{ height: (a[i] / max) * 100 + '%', animationDelay: i * 60 + 'ms' }" :title="`${aName}: ${a[i]}`" />
        <span v-if="b" class="bar b" :style="{ height: (b[i] / max) * 100 + '%', animationDelay: i * 60 + 40 + 'ms' }" :title="`${bName}: ${b[i]}`" />
      </div>
      <span class="l">{{ l }}</span>
    </div>
  </div>
</template>

<style scoped>
.bars {
  display: flex;
  gap: var(--sp-3);
  align-items: stretch;
}
.col {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  min-width: 0;
}
.pair {
  flex: 1;
  width: 100%;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  gap: 5px;
}
.bar {
  flex: 1;
  max-width: 22px;
  border-radius: var(--r-sm) var(--r-sm) calc(var(--r-sm) / 2) calc(var(--r-sm) / 2);
  transform-origin: bottom;
  animation: grow-y 800ms var(--ease-spring) both;
  transition: filter var(--dur);
}
.bar:hover {
  filter: brightness(1.1);
}
.a {
  background: linear-gradient(180deg, var(--p-300), var(--p-500));
}
.b {
  background: linear-gradient(180deg, var(--s-600), var(--s-700));
}
[data-theme='dark'] .b {
  background: linear-gradient(180deg, var(--info-em), hsl(var(--info-h) 60% 40%));
}
.l {
  font-size: var(--fs-xs);
  color: var(--text-3);
  font-weight: var(--fw-strong);
}
</style>
