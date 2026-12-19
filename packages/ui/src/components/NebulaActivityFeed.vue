<script lang="ts">
export interface FeedEvent {
  id: string | number
  at: Date | string
  actor?: string
  text: string
  icon?: string
}
</script>

<script setup lang="ts">
import { computed } from 'vue'
import NebulaIcon from './NebulaIcon.vue'
import { icons } from '../icons'
import { addDays, toIso } from '../utils/date/iso'
import { useI18n } from '../utils/i18n'
import { formatDate } from '../utils/region'
import { toDate } from '../utils/stamp'

const props = defineProps<{ events: FeedEvent[]; region?: string }>()

const i18n = useI18n()

const TIME: Intl.DateTimeFormatOptions = { hour: '2-digit', minute: '2-digit' }
const DAY: Intl.DateTimeFormatOptions = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }

const groups = computed(() => {
  const today = toIso(new Date())
  const yesterday = addDays(today, -1)
  const days = new Map<string, { day: string; date: Date; entries: { event: FeedEvent; index: number; date: Date }[] }>()
  const list = Array.isArray(props.events) ? props.events : []
  list.forEach((event, index) => {
    const date = typeof event === 'object' && event !== null ? toDate(event.at) : null
    if (!date) return
    const day = toIso(date)
    const group = days.get(day) ?? { day, date, entries: [] }
    group.entries.push({ event, index, date })
    days.set(day, group)
  })
  return [...days.values()]
    .sort((a, b) => b.day.localeCompare(a.day))
    .map((group) => ({
      day: group.day,
      heading:
        group.day === today
          ? i18n.t('nebula.feed.today')
          : group.day === yesterday
            ? i18n.t('nebula.feed.yesterday')
            : formatDate(group.date, DAY, { region: props.region }),
      entries: [...group.entries]
        .sort((a, b) => b.date.getTime() - a.date.getTime() || a.index - b.index)
        .map((entry) => ({
          ...entry,
          icon: typeof entry.event.icon === 'string' && entry.event.icon in icons ? entry.event.icon : undefined,
          time: formatDate(entry.date, TIME, { region: props.region }),
        })),
    }))
})
</script>

<template>
  <div v-if="groups.length" class="feed" role="group" :aria-label="i18n.t('nebula.feed.label')">
    <section v-for="group in groups" :key="group.day" class="day">
      <h3 class="heading">{{ group.heading }}</h3>
      <ul class="events">
        <li v-for="entry in group.entries" :key="entry.index" class="event">
          <span class="marker" aria-hidden="true">
            <NebulaIcon v-if="entry.icon" :name="entry.icon" class="marker-ic" />
            <span v-else class="dot" />
          </span>
          <div class="body">
            <slot name="event" :event="entry.event" :index="entry.index">
              <p class="line">
                <span v-if="entry.event.actor" class="actor">{{ entry.event.actor }}</span>
                <span class="text">{{ entry.event.text }}</span>
              </p>
            </slot>
            <time class="when n-num" :datetime="entry.date.toISOString()">{{ entry.time }}</time>
          </div>
        </li>
      </ul>
    </section>
  </div>
  <p v-else class="empty">{{ i18n.t('nebula.feed.empty') }}</p>
</template>

<style scoped>
.feed {
  display: flex;
  flex-direction: column;
  gap: var(--sp-5);
  min-width: 0;
  color: var(--text);
}
.heading {
  margin: 0 0 var(--sp-3);
  color: var(--text-2);
  font-size: var(--fs-sm);
  font-weight: var(--fw-bold);
}
.events {
  display: flex;
  flex-direction: column;
  gap: var(--sp-3);
  margin: 0;
  padding: 0;
  list-style: none;
}
.event {
  display: flex;
  align-items: flex-start;
  gap: var(--sp-3);
  min-width: 0;
  min-height: var(--h-row);
}
.marker {
  display: grid;
  flex: none;
  place-items: center;
  width: var(--h-control-sm);
  height: var(--h-control-sm);
  border-radius: var(--r-pill);
  background: var(--card-sunken);
  color: var(--text-2);
}
.dot {
  width: var(--sp-2);
  height: var(--sp-2);
  border-radius: var(--r-pill);
  background: currentcolor;
}
.body {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: var(--sp-1);
  min-width: 0;
}
.line {
  margin: 0;
  overflow-wrap: anywhere;
}
.actor {
  margin-inline-end: var(--sp-2);
  font-weight: var(--fw-bold);
}
.when {
  align-self: flex-start;
  color: var(--text-3);
  font-size: var(--fs-xs);
}
.empty {
  margin: 0;
  color: var(--text-2);
}
</style>
