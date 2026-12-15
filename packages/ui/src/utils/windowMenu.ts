import type { MenuItem } from '../stores/menu'
import type { NebulaI18n } from './i18n'

export type WindowPlace = 'left' | 'center' | 'right'
export type WindowExtent = 'sm' | 'md' | 'lg'

const PLACES: [WindowPlace, string][] = [
  ['left', 'nebula.window.placeLeft'],
  ['center', 'nebula.window.placeCenter'],
  ['right', 'nebula.window.placeRight'],
]
const EXTENTS: [WindowExtent, string][] = [
  ['sm', 'nebula.window.sizeSm'],
  ['md', 'nebula.window.sizeMd'],
  ['lg', 'nebula.window.sizeLg'],
]

export function windowMenuItems(i18n: NebulaI18n, place: (where: WindowPlace) => void, extent: (size: WindowExtent) => void): MenuItem[] {
  return [
    ...PLACES.map(([where, key]) => ({ label: i18n.t(key), action: () => place(where) })),
    { divider: true },
    ...EXTENTS.map(([size, key]) => ({ label: i18n.t(key), action: () => extent(size) })),
  ]
}
