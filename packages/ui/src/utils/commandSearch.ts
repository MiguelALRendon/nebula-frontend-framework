import type { IconName } from '../icons/index'
import { isNavigable, openChildren, type NavGroup, type NavItem } from './shell/nav'
import { normalizeText } from './textFilter'

export interface CommandAction {
  id: string
  label: string
  icon?: IconName
  run: () => void
}

export type CommandChoice = { kind: 'module'; item: NavItem } | { kind: 'action'; action: CommandAction }

export interface CommandResult {
  kind: 'module' | 'action'
  id: string
  label: string
  icon?: IconName
  path: string
  choice: CommandChoice
}

const isText = (value: unknown): value is string => typeof value === 'string' && value.trim() !== ''

function collect(items: unknown, trail: string[], level: number): CommandResult[] {
  if (!Array.isArray(items)) return []
  return items.flatMap((item: NavItem) => {
    if (!item || typeof item !== 'object' || !isText(item.label)) return []
    const own: CommandResult[] =
      !item.disabled && isNavigable(item, level)
        ? [{ kind: 'module', id: String(item.id), label: item.label, icon: item.icon, path: trail.join(' / '), choice: { kind: 'module', item } }]
        : []
    return [...own, ...collect(openChildren(item, level), [...trail, item.label], level + 1)]
  })
}

function modulesOf(modules: unknown): CommandResult[] {
  if (!Array.isArray(modules)) return []
  return modules.flatMap((group: NavGroup) => (group && typeof group === 'object' ? collect(group.items, isText(group.label) ? [group.label] : [], 1) : []))
}

function actionsOf(actions: unknown): CommandResult[] {
  if (!Array.isArray(actions)) return []
  return actions
    .filter((action: CommandAction) => action && typeof action === 'object' && isText(action.label) && typeof action.run === 'function')
    .map((action: CommandAction) => ({
      kind: 'action',
      id: String(action.id),
      label: action.label,
      icon: action.icon,
      path: '',
      choice: { kind: 'action', action },
    }))
}

const routeKey = (text: string): string =>
  normalizeText(text)
    .replace(/\s*[>/]\s*/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
const routeOf = (result: CommandResult): string => routeKey(result.path ? `${result.path} ${result.label}` : result.label)

export function searchCommands(query: string, modules: NavGroup[], actions: CommandAction[]): CommandResult[] {
  const key = routeKey(typeof query === 'string' ? query : '')
  return [...modulesOf(modules), ...actionsOf(actions)].filter((result) => key === '' || routeOf(result).includes(key))
}
