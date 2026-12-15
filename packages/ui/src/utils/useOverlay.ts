import { type Ref } from 'vue'
import { useLayer } from './layers'
import { useFocusTrap } from './useFocusTrap'
import { useScrim } from './useScrim'

export function useOverlay(open: Ref<boolean>, panel: Ref<HTMLElement | null>, close: () => void) {
  const layer = useLayer(open, { onEscape: close })
  useFocusTrap(panel, open, layer.isTop)
  const { onScrimClick } = useScrim(layer.isTop, close)
  return { zIndex: layer.zIndex, isTop: layer.isTop, onScrimClick }
}
