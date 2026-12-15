import { afterEach, describe, expect, it, vi } from 'vitest'
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { defineComponent, h, ref } from 'vue'
import NebulaTour from '../src/components/NebulaTour.vue'
import { createI18n, NEBULA_I18N } from '../src/utils/i18n'
import { registerIcons } from '../src/icons'
import { resetLayers } from '../src/utils/layers'
import { onMobile, sizedContainer } from './support/container'
import { escape, levelOf, node } from './support/layers'

enableAutoUnmount(afterEach)
afterEach(() => {
  resetLayers()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  document.body.innerHTML = ''
})

const steps = [
  { target: '#uno', title: 'Primero', text: 'Texto uno' },
  { target: '#dos', title: 'Segundo', text: 'Texto dos' },
  { target: '#tres', title: 'Tercero', text: 'Texto tres' },
]

function target(id: string, top = 20, width = 100, height = 40): HTMLElement {
  const element = document.body.appendChild(document.createElement('div'))
  element.id = id
  element.getBoundingClientRect = () => new DOMRect(30, top, width, height)
  return element
}

const targets = (...ids: string[]) => ids.map((id) => target(id))

interface Setup {
  props?: Record<string, unknown>
  slots?: Record<string, string>
  mobile?: boolean
  width?: number
  provide?: Record<symbol, unknown>
}

function sized(width: number, height: number): void {
  vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockImplementation(function (this: HTMLElement) {
    return this.matches('.nebula-tour-globe') ? width : 0
  })
  vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(function (this: HTMLElement) {
    return this.matches('.nebula-tour-globe') ? height : 0
  })
}

async function open({ props = {}, slots = {}, mobile = false, width = 1000, provide = {} }: Setup = {}) {
  onMobile(mobile)
  sizedContainer('.nebula-tour', width, 0)
  const view = mount(NebulaTour, { props: { modelValue: true, steps, ...props }, slots, attachTo: document.body, global: { provide } })
  await flushPromises()
  return view
}

const globe = () => node('.nebula-tour-globe')!
const count = () => node('.nebula-tour-count')!.textContent
const title = () => globe().querySelector('h3')!.textContent
const button = (name: string) => node(`.nebula-tour-${name}`) as HTMLButtonElement

async function click(name: string): Promise<void> {
  button(name).click()
  await flushPromises()
}

async function arrow(name: string, from: HTMLElement = globe()): Promise<void> {
  from.dispatchEvent(new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true }))
  await flushPromises()
}

describe('NebulaTour', () => {
  it('cerrado no pinta globo ni recorte', async () => {
    targets('uno')
    await open({ props: { modelValue: false } })
    expect(node('[role="dialog"]')).toBeNull()
    expect(node('.nebula-tour-cut')).toBeNull()
  })

  it('muestra el primer paso resaltado, con contador y el globo enfocado', async () => {
    const [first] = targets('uno', 'dos', 'tres')
    const scroll = vi.fn()
    first.scrollIntoView = scroll
    await open()
    expect(globe().getAttribute('role')).toBe('dialog')
    expect(globe().getAttribute('aria-label')).toBe('Primero')
    expect(globe().querySelector('p')!.textContent).toBe('Texto uno')
    expect(globe().querySelector('.nebula-tour-content')!.getAttribute('aria-live')).toBe('polite')
    expect(count()).toBe('1 / 3')
    expect(node('.nebula-tour-globe .sr-only')!.textContent).toBe('Paso 1 de 3')
    expect(document.activeElement).toBe(globe())
    const cut = node('.nebula-tour-cut')!
    expect(cut.style.top).toContain('20px')
    expect(cut.style.left).toContain('30px')
    expect(cut.style.width).toContain('100px')
    expect(levelOf(globe())).toBeGreaterThan(levelOf(cut))
    expect(button('prev').disabled).toBe(true)
    expect(globe().querySelector('.popover-close')).toBeNull()
    expect(scroll).toHaveBeenCalledWith({ block: 'center', inline: 'nearest', behavior: 'smooth' })
  })

  it('avanza, retrocede, termina y avisa del índice', async () => {
    targets('uno', 'dos', 'tres')
    const view = await open()
    await click('next')
    expect([title(), count()]).toEqual(['Segundo', '2 / 3'])
    await click('prev')
    expect(title()).toBe('Primero')
    await click('next')
    await click('next')
    expect(button('next').textContent!.trim()).toBe('Finalizar')
    await click('next')
    expect(view.emitted('finish')).toHaveLength(1)
    expect(view.emitted('skip')).toBeUndefined()
    expect(view.emitted('update:modelValue')).toEqual([[false]])
    expect(view.emitted('update:index')).toEqual([[0], [1], [0], [1], [2]])
    expect(node('[role="dialog"]')).toBeNull()
  })

  it('omite el paso sin elemento, el selector inválido y el invisible', async () => {
    targets('tres')
    target('cero', 20, 0, 0)
    target('oculto').style.visibility = 'hidden'
    const view = await open({
      props: {
        steps: [
          { target: '#no-existe', title: 'A', text: '' },
          { target: '!!', title: 'B', text: '' },
          { target: '#cero', title: 'C', text: '' },
          { target: '#oculto', title: 'D', text: '' },
          { target: '#tres', title: 'E', text: '' },
        ],
      },
    })
    expect(view.emitted('step-missing')).toEqual([[0], [1], [2], [3]])
    expect([title(), count()]).toEqual(['E', '5 / 5'])
    expect(button('prev').disabled).toBe(true)
    await arrow('ArrowLeft')
    expect(title()).toBe('E')
  })

  it('termina cuando los pasos que quedan no tienen elemento', async () => {
    targets('uno')
    const view = await open()
    expect(button('next').textContent!.trim()).toBe('Finalizar')
    await click('next')
    expect(view.emitted('step-missing')).toEqual([[1], [2]])
    expect(view.emitted('finish')).toHaveLength(1)
  })

  it('sin pasos o sin ningún elemento se cierra sin darlo por terminado', async () => {
    const empty = await open({ props: { steps: [] } })
    expect(empty.emitted('update:modelValue')).toEqual([[false]])
    const missing = await open()
    expect(missing.emitted('step-missing')).toHaveLength(3)
    expect(missing.emitted('update:modelValue')).toEqual([[false]])
    expect(missing.emitted('finish')).toBeUndefined()
    expect(node('[role="dialog"]')).toBeNull()
  })

  it('Omitir y Escape emiten skip y Escape devuelve el foco a quien lanzó el recorrido', async () => {
    targets('uno')
    const launcher = document.body.appendChild(document.createElement('button'))
    launcher.focus()
    const view = await open()
    await escape()
    expect(view.emitted('skip')).toHaveLength(1)
    expect(view.emitted('update:modelValue')).toEqual([[false]])
    expect(document.activeElement).toBe(launcher)
    const other = await open()
    await click('skip')
    expect(other.emitted('skip')).toHaveLength(1)
  })

  it('las flechas cambian de paso salvo en un campo propio', async () => {
    targets('uno', 'dos', 'tres')
    await open({ slots: { step: '<template #step="{ index, step }"><input class="campo" /><h3>{{ step.title }} {{ index }}</h3></template>' } })
    expect(title()).toBe('Primero 0')
    await arrow('ArrowRight')
    expect(title()).toBe('Segundo 1')
    await arrow('ArrowRight', node('.campo')!)
    await arrow('a')
    expect(title()).toBe('Segundo 1')
    await arrow('ArrowLeft')
    expect(title()).toBe('Primero 0')
  })

  it('el slot puede avanzar y retroceder', async () => {
    targets('uno', 'dos')
    await open({
      slots: {
        step: '<template #step="{ next, prev, index }"><button class="ir" @click="next">{{ index }}</button><button class="volver" @click="prev">v</button></template>',
      },
    })
    node('.ir')!.click()
    await flushPromises()
    expect(node('.ir')!.textContent).toBe('1')
    node('.volver')!.click()
    await flushPromises()
    expect(node('.ir')!.textContent).toBe('0')
  })

  it('empieza en index, lo sigue y funciona con v-model:index', async () => {
    targets('uno', 'dos', 'tres')
    onMobile(false)
    const index = ref(1)
    mount(
      defineComponent({
        render: () => h(NebulaTour, { modelValue: true, steps, index: index.value, 'onUpdate:index': (next: number) => (index.value = next) }),
      }),
      { attachTo: document.body },
    )
    await flushPromises()
    expect(title()).toBe('Segundo')
    index.value = 2
    await flushPromises()
    expect(title()).toBe('Tercero')
    index.value = 0
    await flushPromises()
    expect(title()).toBe('Primero')
    await click('next')
    expect(index.value).toBe(1)
  })

  it('se abre y se cierra desde fuera', async () => {
    targets('uno', 'dos', 'tres')
    const view = await open({ props: { modelValue: false, index: 9 } })
    await view.setProps({ modelValue: true })
    await flushPromises()
    expect(title()).toBe('Tercero')
    await view.setProps({ modelValue: false })
    await flushPromises()
    expect(node('[role="dialog"]')).toBeNull()
    expect(node('.nebula-tour-cut')).toBeNull()
  })

  it('sigue al elemento al desplazar y redimensionar, y lo omite si deja de verse', async () => {
    const [first, second] = targets('uno', 'dos')
    const view = await open()
    first.getBoundingClientRect = () => new DOMRect(30, 70, 100, 40)
    window.dispatchEvent(new Event('scroll'))
    await flushPromises()
    expect(node('.nebula-tour-cut')!.style.top).toContain('70px')
    first.style.visibility = 'hidden'
    window.dispatchEvent(new Event('resize'))
    await flushPromises()
    expect(view.emitted('step-missing')).toEqual([[0]])
    expect(title()).toBe('Segundo')
    second.remove()
    window.dispatchEvent(new Event('scroll'))
    await flushPromises()
    expect(node('[role="dialog"]')).toBeNull()
    expect(view.emitted('finish')).toBeUndefined()
  })

  it('rehace el paso si cambia la lista y se cierra si queda vacía', async () => {
    targets('uno', 'dos')
    const view = await open()
    await view.setProps({ steps: [{ target: '#dos', title: 'Nuevo', text: '' }] })
    await flushPromises()
    expect([title(), count()]).toEqual(['Nuevo', '1 / 1'])
    await view.setProps({ steps: [] })
    await flushPromises()
    expect(node('[role="dialog"]')).toBeNull()
  })

  it('traduce los botones y admite iconos propios', async () => {
    registerIcons({ right: defineComponent({ render: () => h('i', { class: 'propio' }) }) })
    targets('uno', 'dos')
    await open({ props: { steps: steps.slice(0, 2) }, provide: { [NEBULA_I18N as symbol]: createI18n({ locale: 'en' }) } })
    expect(['skip', 'prev', 'next'].map((name) => button(name).textContent!.trim())).toEqual(['Skip', 'Previous', 'Next'])
    expect(node('.nebula-tour-globe .sr-only')!.textContent).toBe('Step 1 of 2')
    expect(button('next').querySelector('.propio')).not.toBeNull()
    await click('next')
    expect(button('next').textContent!.trim()).toBe('Finish')
  })

  it.each([
    ['anclado si cabe', { mobile: true }, 200, 'is-anchored'],
    ['pantalla completa en un teléfono si no cabe', { mobile: true }, 2000, 'is-full'],
    ['emergente en un contenedor angosto si no cabe', { width: 400 }, 2000, 'is-popup'],
    ['anclado en escritorio aunque no quepa', {}, 2000, 'is-anchored'],
  ])('queda %s', async (_name, setup, height, mode) => {
    targets('uno')
    sized(300, height)
    await open(setup)
    expect(globe().classList).toContain(mode)
  })

  it('un globo más ancho que la ventana tampoco cabe', async () => {
    targets('uno')
    sized(5000, 100)
    await open({ mobile: true })
    expect(globe().classList).toContain('is-full')
  })

  it('si el elemento del paso desaparece lo detecta sin esperar a un scroll y pasa al siguiente', async () => {
    const [first] = targets('uno', 'dos')
    const view = await open()
    expect(title()).toBe('Primero')
    first.remove()
    await flushPromises()
    expect(view.emitted('step-missing')).toEqual([[0]])
    expect(title()).toBe('Segundo')
  })

  it('si desaparece el último elemento visible se cierra sin dar el recorrido por terminado', async () => {
    const [only] = targets('uno')
    const view = await open()
    only.remove()
    await flushPromises()
    expect(view.emitted('update:modelValue')).toEqual([[false]])
    expect(view.emitted('finish')).toBeUndefined()
  })
})
