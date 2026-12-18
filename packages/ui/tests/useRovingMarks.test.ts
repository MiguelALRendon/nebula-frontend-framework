import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick } from 'vue'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { useActiveMark, useRovingMarks } from '../src/utils/useRovingMarks'

enableAutoUnmount(afterEach)

const key = (name: string) => new KeyboardEvent('keydown', { key: name, cancelable: true })

describe('useRovingMarks', () => {
  it('recorre la lista plana y se detiene en los extremos', () => {
    const roving = useRovingMarks(() => ['a', 'b', 'c'])
    expect(roving.tabbable.value).toBe('a')
    roving.onKeydown(key('ArrowRight'))
    expect(roving.focused.value).toBe('b')
    roving.onFocus('b')
    roving.onKeydown(key('End'))
    roving.onKeydown(key('ArrowDown'))
    expect(roving.focused.value).toBe('c')
    roving.onFocus('c')
    roving.onKeydown(key('Home'))
    expect(roving.focused.value).toBe('a')
  })

  it('con pasos de cuadrícula salta por filas', () => {
    const roving = useRovingMarks(
      () => ['a', 'b', 'c', 'd'],
      () => ({ across: 1, down: 2 }),
    )
    roving.onKeydown(key('ArrowDown'))
    expect(roving.focused.value).toBe('c')
  })

  it('un vecino propio manda sobre la lista plana salvo que no lo haya', () => {
    const roving = useRovingMarks(
      () => ['a', 'b', 'c'],
      undefined,
      (id, name) => (name === 'ArrowUp' ? 'c' : undefined),
    )
    roving.onKeydown(key('ArrowUp'))
    expect(roving.focused.value).toBe('c')
    roving.onFocus('c')
    roving.onKeydown(key('Home'))
    expect(roving.focused.value).toBe('a')
  })

  it('ignora otras teclas y las listas vacías', () => {
    const roving = useRovingMarks(() => [])
    const event = key('ArrowRight')
    roving.onKeydown(event)
    expect(event.defaultPrevented).toBe(false)
    expect(roving.tabbable.value).toBeNull()
  })

  it('enfoca el elemento destino', async () => {
    const wrapper = mount(
      defineComponent({
        setup() {
          const roving = useRovingMarks(() => ['a', 'b'])
          return () =>
            h(
              'div',
              { ref: (element) => (roving.root.value = element as HTMLElement | null), onKeydown: roving.onKeydown },
              ['a', 'b'].map((id) => h('button', { 'data-mark': id })),
            )
        },
      }),
      { attachTo: document.body },
    )
    await wrapper.find('[data-mark="a"]').trigger('keydown', { key: 'ArrowRight' })
    await nextTick()
    expect(document.activeElement).toBe(wrapper.find('[data-mark="b"]').element)
  })
})

describe('useActiveMark', () => {
  const setup = () => {
    const roving = { onKeydown: vi.fn(), onFocus: vi.fn() }
    return { roving, ...useActiveMark<number>(roving) }
  }

  it('al enfocar marca la parada y la clave activa, y release la limpia', () => {
    const { roving, active, onFocus, release } = setup()
    onFocus('s1', 4)
    expect(roving.onFocus).toHaveBeenCalledWith('s1')
    expect(active.value).toBe(4)
    release()
    expect(active.value).toBeNull()
  })

  it('sin clave usa el id', () => {
    const roving = { onKeydown: vi.fn(), onFocus: vi.fn() }
    const { active, onFocus } = useActiveMark(roving)
    onFocus('x')
    expect(active.value).toBe('x')
  })

  it('Enter y Espacio eligen, Escape suelta y el resto va al recorrido', () => {
    const { roving, active, onFocus, onKey } = setup()
    const choose = vi.fn()
    onFocus('s1', 1)
    const enter = key('Enter')
    onKey(enter, choose)
    onKey(key(' '), choose)
    expect(choose).toHaveBeenCalledTimes(2)
    expect(enter.defaultPrevented).toBe(true)
    onKey(key('Escape'), choose)
    expect(active.value).toBeNull()
    const arrow = key('ArrowLeft')
    onKey(arrow, choose)
    expect(roving.onKeydown).toHaveBeenCalledWith(arrow)
    expect(choose).toHaveBeenCalledTimes(2)
  })
})
