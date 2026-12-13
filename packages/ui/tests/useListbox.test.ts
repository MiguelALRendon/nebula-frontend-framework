import { afterEach, describe, expect, it, vi } from 'vitest'
import { nextTick, ref } from 'vue'
import { useListbox } from '../src/utils/useListbox'

afterEach(() => {
  document.body.innerHTML = ''
})

function setup(total: number, open = true, extra: { disabled?: boolean; initial?: number; keepSelector?: string; toggleSelector?: string } = {}) {
  const container = document.createElement('div')
  container.innerHTML = Array.from({ length: total }, (_, index) => `<div id="lb-opt-${index}"></div>`).join('')
  document.body.appendChild(container)
  const field = document.createElement('div')
  field.innerHTML = '<input id="campo"><button class="quitar">x</button><span class="flecha">v</span>'
  document.body.appendChild(field)
  const count = ref(total)
  const isOpen = ref(open)
  const onReveal = vi.fn()
  const select = vi.fn()
  const layer = {
    open: isOpen,
    show: vi.fn(async () => {
      isOpen.value = true
    }),
    hide: vi.fn((refocus?: boolean) => {
      isOpen.value = false
      return refocus
    }),
  }
  const input = ref(field.querySelector('input'))
  const listbox = useListbox('lb', () => count.value, layer, ref(container), {
    input,
    disabled: () => extra.disabled ?? false,
    initial: () => extra.initial ?? 0,
    select,
    onReveal,
    keepSelector: extra.keepSelector,
    toggleSelector: extra.toggleSelector,
  })
  return { listbox, count, onReveal, select, layer, container, field, isOpen }
}
const key = (name: string) => new KeyboardEvent('keydown', { key: name, cancelable: true })
const click = (target: Element) => {
  const event = new MouseEvent('click', { bubbles: true })
  Object.defineProperty(event, 'target', { value: target })
  return event
}

describe('useListbox movimiento', () => {
  it('empieza sin opción activa y sin aria-activedescendant', () => {
    const { listbox } = setup(3)
    expect(listbox.active.value).toBe(-1)
    expect(listbox.activeId.value).toBeUndefined()
  })

  it('con la lista cerrada no expone la opción activa', () => {
    const { listbox } = setup(3, false)
    listbox.move(1)
    expect(listbox.active.value).toBe(0)
    expect(listbox.activeId.value).toBeUndefined()
  })

  it('subir sin opción activa va a la última, bajar a la primera y ambas dan la vuelta', () => {
    const { listbox } = setup(3)
    listbox.move(-1)
    expect(listbox.active.value).toBe(2)
    listbox.move(1)
    expect(listbox.active.value).toBe(0)
    expect(listbox.activeId.value).toBe('lb-opt-0')
    const down = setup(3)
    down.listbox.move(1)
    expect(down.listbox.active.value).toBe(0)
  })

  it('sin opciones mover no cambia nada', () => {
    const { listbox, onReveal } = setup(0)
    listbox.move(1)
    expect(listbox.active.value).toBe(-1)
    expect(onReveal).not.toHaveBeenCalled()
  })

  it('saltar va al primero o al último y avisa la opción revelada', async () => {
    const { listbox, onReveal, container } = setup(4)
    const scroll = vi.fn()
    ;(container.lastElementChild as HTMLElement).scrollIntoView = scroll
    listbox.jump(true)
    await nextTick()
    expect(listbox.active.value).toBe(3)
    expect(scroll).toHaveBeenCalledWith({ block: 'nearest' })
    expect(onReveal).toHaveBeenCalledWith(3)
    listbox.jump(false)
    expect(listbox.active.value).toBe(0)
  })

  it('acotar baja la opción activa si la lista se acorta y no la toca si cabe', () => {
    const { listbox, count } = setup(5)
    listbox.jump(true)
    count.value = 2
    listbox.clamp()
    expect(listbox.active.value).toBe(1)
    listbox.clamp()
    expect(listbox.active.value).toBe(1)
  })
})

describe('useListbox teclas comunes', () => {
  it('una flecha con la lista cerrada la abre y activa la inicial', async () => {
    const { listbox, layer } = setup(3, false, { initial: 2 })
    const event = key('ArrowDown')
    expect(await listbox.handleNavKey(event)).toBe(true)
    expect(event.defaultPrevented).toBe(true)
    expect(layer.show).toHaveBeenCalledTimes(1)
    expect(listbox.active.value).toBe(2)
  })

  it('con la lista abierta las flechas se mueven', async () => {
    const { listbox } = setup(3)
    await listbox.handleNavKey(key('ArrowDown'))
    await listbox.handleNavKey(key('ArrowDown'))
    expect(listbox.active.value).toBe(1)
    await listbox.handleNavKey(key('ArrowUp'))
    expect(listbox.active.value).toBe(0)
  })

  it('deshabilitado no abre', async () => {
    const { listbox, layer } = setup(3, false, { disabled: true })
    await listbox.handleNavKey(key('ArrowDown'))
    expect(layer.show).not.toHaveBeenCalled()
  })

  it('Enter elige la activa y sin activa solo se intercepta', async () => {
    const { listbox, select } = setup(3)
    const empty = key('Enter')
    expect(await listbox.handleNavKey(empty)).toBe(true)
    expect(empty.defaultPrevented).toBe(true)
    expect(select).not.toHaveBeenCalled()
    listbox.move(1)
    await listbox.handleNavKey(key('Enter'))
    expect(select).toHaveBeenCalledWith(0)
  })

  it('Escape cierra sin devolver el foco', async () => {
    const { listbox, layer } = setup(3)
    expect(await listbox.handleNavKey(key('Escape'))).toBe(true)
    expect(layer.hide).toHaveBeenCalledWith(false)
  })

  it('Home y End saltan solo con opción activa', async () => {
    const { listbox } = setup(3)
    const idle = key('End')
    expect(await listbox.handleNavKey(idle)).toBe(false)
    expect(idle.defaultPrevented).toBe(false)
    listbox.move(1)
    expect(await listbox.handleNavKey(key('End'))).toBe(true)
    expect(listbox.active.value).toBe(2)
    await listbox.handleNavKey(key('Home'))
    expect(listbox.active.value).toBe(0)
  })

  it('con la lista cerrada Enter, Escape y Home no se interceptan', async () => {
    const { listbox } = setup(3, false)
    for (const name of ['Enter', 'Escape', 'Home']) {
      const event = key(name)
      expect(await listbox.handleNavKey(event)).toBe(false)
      expect(event.defaultPrevented).toBe(false)
    }
  })

  it('otra tecla no se maneja', async () => {
    const { listbox } = setup(3)
    expect(await listbox.handleNavKey(key('a'))).toBe(false)
  })
})

describe('useListbox clic en el campo', () => {
  it('enfoca la entrada y abre', () => {
    const { listbox, layer, field } = setup(3, false)
    listbox.onFieldClick(click(field))
    expect(document.activeElement).toBe(field.querySelector('input'))
    expect(layer.show).toHaveBeenCalled()
  })

  it('un clic en un elemento conservado no hace nada', () => {
    const { listbox, layer, field } = setup(3, false, { keepSelector: '.quitar' })
    listbox.onFieldClick(click(field.querySelector('.quitar')!))
    expect(layer.show).not.toHaveBeenCalled()
    expect(document.activeElement).not.toBe(field.querySelector('input'))
  })

  it('el clic en la flecha con la lista abierta la cierra y cerrada la abre', () => {
    const open = setup(3, true, { toggleSelector: '.flecha' })
    open.listbox.onFieldClick(click(open.field.querySelector('.flecha')!))
    expect(open.layer.hide).toHaveBeenCalledWith(false)
    const closed = setup(3, false, { toggleSelector: '.flecha' })
    closed.listbox.onFieldClick(click(closed.field.querySelector('.flecha')!))
    expect(closed.layer.show).toHaveBeenCalled()
  })

  it('sin selectores definidos cualquier clic abre', () => {
    const { listbox, layer, field } = setup(3, true)
    listbox.onFieldClick(click(field.querySelector('.flecha')!))
    expect(layer.hide).not.toHaveBeenCalled()
  })
})

describe('useListbox sin entrada propia y con foco al cerrar', () => {
  const layer = () => ({ open: ref(true), show: vi.fn(async () => undefined), hide: vi.fn() })

  it('Escape devuelve el foco solo si se pide', async () => {
    const keep = layer()
    await useListbox('a', () => 1, keep, ref(null), { disabled: () => false, initial: () => 0, select: vi.fn(), refocusOnEscape: true }).handleNavKey(
      key('Escape'),
    )
    expect(keep.hide).toHaveBeenCalledWith(true)
  })

  it('sin entrada el clic en el campo abre sin fallar', () => {
    const closed = layer()
    closed.open.value = false
    const listbox = useListbox('a', () => 1, closed, ref(null), { disabled: () => false, initial: () => 0, select: vi.fn() })
    expect(() => listbox.onFieldClick(click(document.body))).not.toThrow()
    expect(closed.show).toHaveBeenCalled()
  })
})
