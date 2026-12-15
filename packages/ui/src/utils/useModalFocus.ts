import { computed, type Ref } from 'vue'
import { useLayer } from './layers'
import { useFocusTrap } from './useFocusTrap'
import { useScrim } from './useScrim'

export function useModalFocus(open: () => boolean, dialog: Ref<HTMLElement | undefined>, close: () => void) {
  const active = computed(open)
  const layer = useLayer(active, { onEscape: close, within: () => dialog.value })
  useFocusTrap(dialog, active, layer.isTop, { autoFocus: false, opener: layer.opener })
  const { onScrimClick } = useScrim(layer.isTop, close)
  return { zIndex: layer.zIndex, isTop: layer.isTop, onScrimClick }
}
