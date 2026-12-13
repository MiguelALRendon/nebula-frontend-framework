import type { InjectionKey } from 'vue'

export type ChoiceValue = string | number

export interface NebulaRadioOption {
  value: ChoiceValue
  label: string
  disabled?: boolean
}
export interface NebulaCheckboxOption {
  value: ChoiceValue
  label: string
  disabled?: boolean
}

export interface RadioEntry {
  value: ChoiceValue
  disabled: boolean
}

export interface RadioGroupContext {
  selected: () => ChoiceValue | undefined
  disabled: () => boolean
  name: () => string | undefined
  tabValue: () => ChoiceValue | undefined
  select: (value: ChoiceValue) => void
  register: (id: string, entry: () => RadioEntry) => void
  unregister: (id: string) => void
}

export const RADIO_GROUP: InjectionKey<RadioGroupContext> = Symbol('nebula-radio-group')

export function radioTarget(key: string, count: number, current: number): number {
  if (count <= 0) return -1
  const forward = key === 'ArrowDown' || key === 'ArrowRight'
  const backward = key === 'ArrowUp' || key === 'ArrowLeft'
  if (key === 'Home') return 0
  if (key === 'End') return count - 1
  if (!forward && !backward) return -1
  if (current < 0) return forward ? 0 : count - 1
  return forward ? (current + 1) % count : (current - 1 + count) % count
}

export function resolveTabStop(entries: RadioEntry[], selected: ChoiceValue | undefined): ChoiceValue | undefined {
  const enabled = entries.filter((entry) => !entry.disabled)
  const chosen = enabled.find((entry) => selected !== undefined && entry.value === selected)
  return (chosen ?? enabled[0])?.value
}

export function toggleValue<T extends ChoiceValue>(model: T[], value: T, on: boolean): T[] {
  const rest = model.filter((item) => item !== value)
  return on ? [...rest, value] : rest
}

export function toggle<T extends ChoiceValue>(model: T[], value: T): T[] {
  return toggleValue(model, value, !model.includes(value))
}

export interface AllState {
  enabled: ChoiceValue[]
  checked: boolean
  mixed: boolean
  count: number
}

export function allState(model: ChoiceValue[], options: NebulaCheckboxOption[], groupDisabled: boolean): AllState {
  const values = new Set(options.map((option) => option.value))
  const enabled = groupDisabled ? [] : [...new Set(options.filter((option) => !option.disabled).map((option) => option.value))]
  const selected = enabled.filter((value) => model.includes(value))
  const count = [...values].filter((value) => model.includes(value)).length
  const checked = enabled.length > 0 && selected.length === enabled.length
  return { enabled, checked, mixed: count > 0 && !checked, count }
}

export function toggleAll(model: ChoiceValue[], state: Pick<AllState, 'enabled'>, on: boolean): ChoiceValue[] {
  const rest = model.filter((value) => !state.enabled.includes(value))
  return on ? [...rest, ...state.enabled] : rest
}
