import type { InjectionKey } from 'vue'
import type { OrgItem } from './orgModel'

export interface OrgContext {
  isOpen: (id: string) => boolean
  isTabbable: (key: string) => boolean
  toggle: (item: OrgItem) => void
  select: (item: OrgItem) => void
  focus: (key: string) => void
  toggleLabel: (item: OrgItem) => string
  untitled: () => string
}

export const orgContextKey: InjectionKey<OrgContext> = Symbol('nebula-org-chart')
