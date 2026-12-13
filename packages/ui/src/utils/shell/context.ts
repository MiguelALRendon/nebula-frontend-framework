import { inject, type InjectionKey, type Ref } from 'vue'
import type { NavGroup, NavItem, ShellCrumb } from './nav'
import type { CollapsedGroups, ShellTab } from './tabs'

export interface NebulaShell {
  nav: Ref<NavGroup[]>
  activeNavId: Ref<string | undefined>
  title: Ref<string | undefined>
  crumbs: Ref<ShellCrumb[]>
  tabs: Ref<ShellTab[]>
  active: Ref<string>
  collapsedGroups: Ref<CollapsedGroups>
  sidebarCollapsed: Ref<boolean>
  mobile: Ref<boolean>
  mobileNavOpen: Ref<boolean>
  floating?: Ref<boolean>
  select(item: NavItem): void
  openCrumb(crumb: ShellCrumb): void
  openMobileNav(): void
}

export const NEBULA_SHELL: InjectionKey<NebulaShell> = Symbol('nebula-shell')

export const useShell = (): NebulaShell | undefined => inject(NEBULA_SHELL, undefined)
