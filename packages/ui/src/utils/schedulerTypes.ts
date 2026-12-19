export const SCHEDULER_VIEWS = ['day', 'week'] as const

export type SchedulerView = (typeof SCHEDULER_VIEWS)[number]

export interface SchedulerResource {
  id: string
  name: string
}

export interface SchedulerEvent {
  id: string
  resourceId: string
  start: string
  end: string
  title: string
}

export type SchedulerErrorReason = 'invalid-range' | 'invalid-event' | 'invalid-resource' | 'invalid-date' | 'too-many-items'
