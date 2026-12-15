import { onScopeDispose, type Ref } from 'vue'

export function useScrim(isTop: Ref<boolean>, close: () => void) {
  let pressedOnTop: boolean | null = null
  const remember = (): void => {
    pressedOnTop = isTop.value
  }

  window.addEventListener('pointerdown', remember, true)
  onScopeDispose(() => window.removeEventListener('pointerdown', remember, true))

  function onScrimClick(): void {
    const onTop = pressedOnTop ?? isTop.value
    pressedOnTop = null
    if (onTop) close()
  }

  return { onScrimClick }
}
