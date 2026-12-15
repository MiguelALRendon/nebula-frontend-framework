import { onScopeDispose, type Ref } from 'vue'
import { outsidePress } from './popoverLayer'

export interface DismissOptions {
  isTop: Ref<boolean>
  ignore?: Ref<HTMLElement | null>
}

const inToast = (node: Node): boolean => !!(node as Element).closest?.('[data-toast-host]')

export function useDismiss(el: Ref<HTMLElement | null>, onDismiss: () => void, { isTop, ignore }: DismissOptions): void {
  const press = outsidePress(
    (node) => !el.value || el.value.contains(node) || !!ignore?.value?.contains(node) || inToast(node),
    () => {
      if (isTop.value) onDismiss()
    },
  )
  press.listen()
  onScopeDispose(press.unlisten)
}
