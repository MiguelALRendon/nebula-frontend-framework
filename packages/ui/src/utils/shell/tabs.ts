import type { IconName } from '../../icons/index'

export interface ShellTab {
  id: string
  title: string
  icon?: IconName
  parent?: string
  closable?: boolean
}

export type CollapsedGroups = Record<string, boolean>

export interface TabsState {
  tabs: ShellTab[]
  active: string
}

const findTab = (tabs: ShellTab[], id: string | undefined): ShellTab | undefined => tabs.find((tab) => tab.id === id)

export const isClosable = (tab: ShellTab): boolean => tab.closable !== false

export function parentOf(tabs: ShellTab[], tab: ShellTab): string | undefined {
  const parent = findTab(tabs, tab.parent)
  return parent && !findTab(tabs, parent.parent) ? parent.id : undefined
}

export const childrenOf = (tabs: ShellTab[], id: string): ShellTab[] => tabs.filter((tab) => parentOf(tabs, tab) === id)

export const duplicatedIds = (tabs: { id: string }[]): string[] => [
  ...new Set(tabs.filter((tab, index) => tabs.findIndex((other) => other.id === tab.id) !== index).map((tab) => tab.id)),
]

export const uniqueById = <T extends { id: string }>(items: T[]): T[] =>
  items.filter((item, index) => items.findIndex((other) => other.id === item.id) === index)

export function orderTabs(tabs: ShellTab[]): ShellTab[] {
  const unique = uniqueById(tabs)
  return unique.filter((tab) => !parentOf(unique, tab)).flatMap((root) => [root, ...childrenOf(unique, root.id)])
}

export function visibleTabs(tabs: ShellTab[], collapsed: CollapsedGroups): ShellTab[] {
  return orderTabs(tabs).filter((tab) => {
    const parent = parentOf(tabs, tab)
    return !parent || !collapsed[parent]
  })
}

export function activate(collapsed: CollapsedGroups, tabs: ShellTab[], id: string): CollapsedGroups {
  const tab = findTab(tabs, id)
  const parent = tab && parentOf(tabs, tab)
  return parent && collapsed[parent] ? { ...collapsed, [parent]: false } : collapsed
}

export function openTab(tabs: ShellTab[], tab: ShellTab): ShellTab[] {
  if (findTab(tabs, tab.id)) return tabs
  const last = tabs.reduce((found, other, index) => (other.id === tab.parent || other.parent === tab.parent ? index : found), -1)
  const at = tab.parent === undefined || last < 0 ? tabs.length : last + 1
  return [...tabs.slice(0, at), tab, ...tabs.slice(at)]
}

export function closeTab(tabs: ShellTab[], active: string, id: string): TabsState {
  const target = findTab(tabs, id)
  if (!target || !isClosable(target)) return { tabs, active }
  const doomed = new Set([id, ...childrenOf(tabs, id).map((child) => child.id)])
  const remaining = tabs.filter((tab) => !doomed.has(tab.id) || findTab(tabs, tab.id) !== tab)
  if (!doomed.has(active)) return { tabs: remaining, active }
  const order = orderTabs(tabs)
  const previous = order.slice(
    0,
    order.findIndex((tab) => tab.id === id),
  )
  const next = parentOf(tabs, target) ?? previous.filter((tab) => !doomed.has(tab.id)).pop()?.id ?? orderTabs(remaining)[0]?.id ?? ''
  return { tabs: remaining, active: next }
}

export function closeOthers(tabs: ShellTab[], id: string): TabsState {
  const target = findTab(tabs, id)
  if (!target) return { tabs, active: id }
  const keep = new Set([id, parentOf(tabs, target), ...childrenOf(tabs, id).map((child) => child.id)])
  return { tabs: tabs.filter((tab) => keep.has(tab.id) || !isClosable(tab)), active: id }
}

export function closeRight(tabs: ShellTab[], active: string, id: string): TabsState {
  const order = orderTabs(tabs)
  const at = order.findIndex((tab) => tab.id === id)
  if (at < 0) return { tabs, active }
  const doomed = new Set(
    order
      .slice(at + 1)
      .filter(isClosable)
      .map((tab) => tab.id),
  )
  return { tabs: tabs.filter((tab) => !doomed.has(tab.id)), active: doomed.has(active) ? id : active }
}

export function toggleGroup(collapsed: CollapsedGroups, tabs: ShellTab[], active: string, parent: string): { collapsed: CollapsedGroups; active: string } {
  const closing = !collapsed[parent]
  const hidesActive = closing && childrenOf(tabs, parent).some((child) => child.id === active)
  return { collapsed: { ...collapsed, [parent]: closing }, active: hidesActive ? parent : active }
}
