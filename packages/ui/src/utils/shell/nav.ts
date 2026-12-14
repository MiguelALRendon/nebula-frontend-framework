import type { IconName } from '../../icons/index'
import { matchesText } from '../textFilter'

export interface NavItem {
  id: string
  label: string
  icon?: IconName
  children?: NavItem[]
  disabled?: boolean
  navigable?: boolean
  expanded?: boolean
  expandOnSelect?: boolean
}

export interface NavGroup {
  label: string
  items: NavItem[]
}

export interface ShellCrumb {
  id?: string
  label: string
  href?: string
}

export const NAV_MAX_DEPTH = 3

export const visibleChildren = (item: NavItem, level: number): NavItem[] => (level < NAV_MAX_DEPTH ? (item.children ?? []) : [])

export const openChildren = (item: NavItem, level: number): NavItem[] => (item.disabled ? [] : visibleChildren(item, level))

export const isNavigable = (item: NavItem, level: number): boolean => item.navigable ?? visibleChildren(item, level).length === 0

export const containsId = (item: NavItem, id: string): boolean => item.id === id || !!item.children?.some((child) => containsId(child, id))

function filterItems(items: NavItem[], query: string, level: number): NavItem[] {
  return items.flatMap((item) => {
    if (matchesText(item.label, query)) return [item]
    const children = filterItems(openChildren(item, level), query, level + 1)
    return children.length ? [{ ...item, navigable: isNavigable(item, level), children }] : []
  })
}

export function filterNav(groups: NavGroup[], query: string): NavGroup[] {
  if (!query.trim()) return groups
  return groups.map((group) => ({ ...group, items: filterItems(group.items, query, 1) })).filter((group) => group.items.length)
}

export interface FlatNavItem {
  item: NavItem
  level: number
}

export function flattenNav(items: NavItem[], level = 1): FlatNavItem[] {
  return items.flatMap((item) => [{ item, level }, ...flattenNav(openChildren(item, level), level + 1)])
}

export function ancestorsOf(groups: NavGroup[], id: string | undefined): string[] {
  if (id === undefined) return []
  return flattenNav(groups.flatMap((group) => group.items))
    .filter(({ item }) => !item.disabled && item.id !== id && containsId(item, id))
    .map(({ item }) => item.id)
}

export function hiddenByDepth(groups: NavGroup[]): string[] {
  return flattenNav(groups.flatMap((group) => group.items))
    .filter(({ level }) => level === NAV_MAX_DEPTH)
    .flatMap(({ item }) => (item.children ?? []).map((child) => child.id))
}
