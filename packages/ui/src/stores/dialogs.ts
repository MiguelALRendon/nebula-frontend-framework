import { reactive } from 'vue'
import type { NebulaTone } from '../utils/tones'

export interface ConfirmOptions {
  title: string
  message?: string
  tone?: NebulaTone
  confirmLabel?: string
  cancelLabel?: string
}

export interface PromptOptions {
  title: string
  label?: string
  defaultValue?: string
  validate?: (value: string) => string | null
}

interface EntryBase {
  id: number
  opener: HTMLElement | null
}

export interface ConfirmEntry extends EntryBase {
  kind: 'confirm'
  options: ConfirmOptions
  settle: (accepted: boolean) => void
}

export interface PromptEntry extends EntryBase {
  kind: 'prompt'
  options: PromptOptions
  settle: (value: string | null) => void
}

export type DialogEntry = ConfirmEntry | PromptEntry

export const dialogs = reactive<DialogEntry[]>([])

let sequence = 0

const entryBase = (): EntryBase => ({ id: ++sequence, opener: dialogs[0]?.opener ?? (document.activeElement as HTMLElement | null) })

export function confirm(options: ConfirmOptions): Promise<boolean> {
  return new Promise((settle) => dialogs.push({ ...entryBase(), kind: 'confirm', options, settle }))
}

export function prompt(options: PromptOptions): Promise<string | null> {
  return new Promise((settle) => dialogs.push({ ...entryBase(), kind: 'prompt', options, settle }))
}

export function resolveDialog(id: number, value: boolean | string | null): void {
  const index = dialogs.findIndex((entry) => entry.id === id)
  if (index < 0) return
  const [entry] = dialogs.splice(index, 1)
  if (entry.kind === 'confirm') entry.settle(value === true)
  else entry.settle(typeof value === 'string' ? value : null)
}

export function resetDialogs(): void {
  for (const { id } of [...dialogs]) resolveDialog(id, null)
}
