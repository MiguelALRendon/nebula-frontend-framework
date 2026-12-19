import type { FlowLibrary } from '../flowTypes'

export const flowLoader = {
  load: async (): Promise<FlowLibrary> => (await import('@vue-flow/core')) as unknown as FlowLibrary,
}
