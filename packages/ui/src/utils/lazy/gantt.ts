import type { GanttEngineConstructor } from '../ganttTypes'

export const ganttLoader = {
  load: async (): Promise<GanttEngineConstructor> => (await import('frappe-gantt')).default as unknown as GanttEngineConstructor,
}
