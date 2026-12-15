import { computed, inject, nextTick, shallowRef, watch } from 'vue'
import { NEBULA_DIALOGS, dialogsStore, type DialogEntry } from '../stores/dialogs'

type EntryOf<K extends DialogEntry['kind']> = Extract<DialogEntry, { kind: K }>

export function useDialogHost<K extends DialogEntry['kind']>(kind: K) {
  const { dialogs, resolveDialog } = inject(NEBULA_DIALOGS, dialogsStore)
  const current = computed(() => (dialogs[0]?.kind === kind ? (dialogs[0] as EntryOf<K>) : undefined))
  const shown = shallowRef<EntryOf<K>>()
  const open = computed(() => !!shown.value && current.value?.id === shown.value.id)

  async function restoreFocus(opener: HTMLElement | null): Promise<void> {
    await nextTick()
    const lost = !document.activeElement || document.activeElement === document.body
    if (dialogs.length === 0 && lost && opener?.isConnected) opener.focus()
  }

  watch(
    current,
    async (entry, previous) => {
      if (!entry) {
        if (previous) await restoreFocus(previous.opener)
        return
      }
      await nextTick()
      if (current.value === entry) shown.value = entry
    },
    { immediate: true },
  )

  function answer(value: boolean | string | null): void {
    if (open.value) resolveDialog(shown.value!.id, value)
  }

  return { shown, open, answer }
}
