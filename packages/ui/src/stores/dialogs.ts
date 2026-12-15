import { reactive, type InjectionKey } from 'vue'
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

export function createDialogsStore() {
  const dialogs = reactive<DialogEntry[]>([])
  let sequence = 0

  const entryBase = (): EntryBase => ({ id: ++sequence, opener: dialogs[0]?.opener ?? (document.activeElement as HTMLElement | null) })

  function confirm(options: ConfirmOptions): Promise<boolean> {
    return new Promise((settle) => dialogs.push({ ...entryBase(), kind: 'confirm', options, settle }))
  }

  function prompt(options: PromptOptions): Promise<string | null> {
    return new Promise((settle) => dialogs.push({ ...entryBase(), kind: 'prompt', options, settle }))
  }

  function resolveDialog(id: number, value: boolean | string | null): void {
    const index = dialogs.findIndex((entry) => entry.id === id)
    if (index < 0) return
    const [entry] = dialogs.splice(index, 1)
    if (entry.kind === 'confirm') entry.settle(value === true)
    else entry.settle(typeof value === 'string' ? value : null)
  }

  function resetDialogs(): void {
    for (const { id } of [...dialogs]) resolveDialog(id, null)
  }

  return { dialogs, confirm, prompt, resolveDialog, resetDialogs }
}

export type DialogsStore = ReturnType<typeof createDialogsStore>
export const NEBULA_DIALOGS: InjectionKey<DialogsStore> = Symbol('nebula-dialogs')
export const dialogsStore = createDialogsStore()
export const { dialogs, confirm, prompt, resolveDialog, resetDialogs } = dialogsStore
