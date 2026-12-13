import { defineAsyncComponent, type Component } from 'vue'

export const views: Record<string, Component> = {
  home: defineAsyncComponent(() => import('@/views/HomeView.vue')),
  activity: defineAsyncComponent(() => import('@/views/ActivityView.vue')),
  calendar: defineAsyncComponent(() => import('@/views/CalendarView.vue')),
  projects: defineAsyncComponent(() => import('@/views/ProjectsView.vue')),
  projectDetail: defineAsyncComponent(() => import('@/views/ProjectDetailView.vue')),
  projectForm: defineAsyncComponent(() => import('@/views/ProjectFormView.vue')),
  tasks: defineAsyncComponent(() => import('@/views/TasksView.vue')),
  clients: defineAsyncComponent(() => import('@/views/ClientsView.vue')),
  teams: defineAsyncComponent(() => import('@/views/TeamsView.vue')),
  reports: defineAsyncComponent(() => import('@/views/AnalyticsView.vue')),
  stats: defineAsyncComponent(() => import('@/views/AnalyticsView.vue')),
  prefs: defineAsyncComponent(() => import('@/views/PrefsView.vue')),
  kit: defineAsyncComponent(() => import('@/views/KitView.vue')),
}
