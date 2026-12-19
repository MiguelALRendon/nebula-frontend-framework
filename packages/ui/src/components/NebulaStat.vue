<script lang="ts">
export type StatTrend = 'up' | 'down' | 'flat'

export interface StatComparison {
  value: number
  label: string
}
</script>

<script setup lang="ts">
import { computed, useId } from 'vue'
import NebulaIcon from './NebulaIcon.vue'
import NebulaSparkline from '../charts/NebulaSparkline.vue'
import type { IconName } from '../icons'
import { useI18n } from '../utils/i18n'
import { formatNumber } from '../utils/region'
import { toneClass, type NebulaTone } from '../utils/tones'

const props = defineProps<{
  label: string
  value: number | string
  unit?: string
  trend?: StatTrend
  tone?: NebulaTone
  comparison?: StatComparison
  series?: number[]
  format?: Intl.NumberFormatOptions
  region?: string
}>()

const DASH = '—'
const TREND_ICON: Record<StatTrend, IconName> = { up: 'trendup', down: 'trenddown', flat: 'minus' }

const i18n = useI18n()
const uid = useId()
const money = (amount: number) => (Number.isFinite(amount) ? formatNumber(amount, props.format, { region: props.region }) : DASH)

const shown = computed(() => (typeof props.value === 'number' ? money(props.value) : String(props.value ?? '')))
const trend = computed(() => (props.trend && props.trend in TREND_ICON ? props.trend : undefined))
const toned = computed(() => (props.tone === undefined ? '' : toneClass(props.tone)))
const points = computed(() => (Array.isArray(props.series) ? props.series.filter((point) => Number.isFinite(point)) : []))
const comparison = computed(() => {
  const own = props.comparison
  if (typeof own !== 'object' || own === null) return null
  const base = own.value
  const current = props.value
  const fraction =
    typeof current === 'number' && Number.isFinite(current) && Number.isFinite(base) && base !== 0 ? (current - base) / Math.abs(base) : Number.NaN
  const delta = Number.isFinite(fraction) ? formatNumber(fraction, { style: 'percent', signDisplay: 'exceptZero' }, { region: props.region }) : DASH
  return { text: i18n.t('nebula.stat.comparison', { label: own.label, value: money(base) }), delta }
})
</script>

<template>
  <article class="stat" :aria-labelledby="`${uid}-k`">
    <span v-if="$slots.icon" class="ic" aria-hidden="true"><slot name="icon" /></span>
    <div class="kv">
      <span :id="`${uid}-k`" class="k">{{ label }}</span>
      <span class="num n-num"
        >{{ shown }}<span v-if="unit" class="unit"> {{ unit }}</span></span
      >
    </div>
    <div v-if="trend || comparison || points.length > 1 || $slots.footer" class="foot">
      <NebulaSparkline v-if="points.length > 1" :data="points" />
      <span v-if="trend" class="trend" :class="[toned, { neutral: !toned }]">
        <NebulaIcon :name="TREND_ICON[trend]" class="trend-ic" />
        <span>{{ i18n.t(`nebula.stat.${trend}`) }}</span>
      </span>
      <span v-if="comparison" class="cmp">
        <span class="cmp-text">{{ comparison.text }}</span>
        <span class="delta n-num"
          ><span class="sr-only">{{ i18n.t('nebula.stat.delta') }} </span>{{ comparison.delta }}</span
        >
      </span>
      <slot name="footer" />
    </div>
  </article>
</template>

<style scoped src="../styles/tones.css"></style>

<style scoped>
.stat {
  display: flex;
  flex-direction: column;
  gap: var(--sp-4);
  min-width: 0;
  color: var(--text);
}
.kv,
.k {
  overflow-wrap: anywhere;
}
.ic {
  display: grid;
  place-items: center;
  width: var(--h-control);
  height: var(--h-control);
  border-radius: var(--r-pill);
  background: var(--primary-tint);
  color: var(--s-600);
}
[data-theme='dark'] .ic {
  color: var(--p-300);
}
.num {
  font-family: var(--font-display);
  font-size: clamp(var(--fs-xl), 19.5cqi, var(--fs-3xl));
  font-weight: var(--fw-bold);
  letter-spacing: -0.03em;
  line-height: 1.1;
  overflow-wrap: anywhere;
  text-align: start;
}
.unit {
  font-family: var(--font-ui);
  font-size: var(--fs-md);
  font-weight: var(--fw-medium);
  letter-spacing: normal;
  color: var(--text-2);
}
.foot {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--sp-3);
  min-height: calc(var(--sp-6) + var(--sp-1));
}
.trend {
  display: inline-flex;
  align-items: center;
  gap: var(--sp-1);
  min-height: var(--tap);
  padding: 0 var(--sp-3);
  border-radius: var(--r-pill);
  background: var(--tone-bg);
  color: var(--tone-fg);
  font-size: var(--fs-xs);
  font-weight: var(--fw-medium);
}
.trend.neutral {
  background: var(--card-sunken);
  color: var(--text-2);
}
.trend-ic {
  flex: none;
  color: var(--tone-ic, currentColor);
}
.cmp {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: var(--sp-2);
  min-width: 0;
  color: var(--text-2);
  font-size: var(--fs-xs);
  overflow-wrap: anywhere;
}
.delta {
  font-weight: var(--fw-bold);
  color: var(--text);
}
</style>
