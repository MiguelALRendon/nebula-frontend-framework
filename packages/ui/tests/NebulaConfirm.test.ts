import { afterEach, describe, expect, it } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { defineComponent, h, nextTick, ref } from 'vue'
import NebulaConfirm from '../src/components/NebulaConfirm.vue'
import NebulaDialog from '../src/components/NebulaDialog.vue'
import NebulaPrompt from '../src/components/NebulaPrompt.vue'
import NebulaGlassMenu from '../src/components/NebulaGlassMenu.vue'
import { menu, openMenu } from '../src/stores/menu'
import { confirm, prompt, resetDialogs } from '../src/stores/dialogs'
import { setLocale } from '../src/utils/i18n'
import { dialogNode, dialogNodes, escape, focusedButton, mountHosts, press, settle } from './support/dialog-hosts'

enableAutoUnmount(afterEach)
afterEach(async () => {
  resetDialogs()
  await settle()
  setLocale('es')
  document.body.innerHTML = ''
})

const text = (selector: string) => dialogNode().querySelector(selector)?.textContent?.trim()

describe('foco inmediato y repetición', () => {
  it('el foco entra al diálogo sin esperar a la transición', async () => {
    const trigger = focusedButton()
    mountHosts(NebulaConfirm)
    void confirm({ title: 'x' })
    for (let turn = 0; turn < 4; turn += 1) await nextTick()
    expect(document.activeElement).not.toBe(trigger)
    expect(document.activeElement).toBe(dialogNode().querySelector('.cancel'))
  })

  it('un Enter que sigue pulsado no activa los botones del diálogo recién abierto', async () => {
    mountHosts(NebulaConfirm)
    void confirm({ title: 'x' })
    await settle()
    const enter = (repeat: boolean) => new KeyboardEvent('keydown', { key: 'Enter', repeat, bubbles: true, cancelable: true })
    const cancel = dialogNode().querySelector('.cancel')!
    const held = enter(true)
    const pressed = enter(false)
    cancel.dispatchEvent(held)
    cancel.dispatchEvent(pressed)
    expect([held.defaultPrevented, pressed.defaultPrevented]).toEqual([true, false])
  })
})

describe('NebulaConfirm', () => {
  it('sin peticiones no dibuja diálogo', async () => {
    mountHosts(NebulaConfirm)
    await settle()
    expect(dialogNodes()).toHaveLength(0)
  })

  it('muestra título, mensaje, icono y botones, y enfoca cancelar', async () => {
    mountHosts(NebulaConfirm)
    confirm({ title: '¿Borrar?', message: 'No se puede deshacer' })
    await settle()
    expect(dialogNode().getAttribute('aria-label')).toBe('¿Borrar?')
    expect([text('.message'), text('.cancel'), text('.accept')]).toEqual(['No se puede deshacer', 'Cancelar', 'Aceptar'])
    expect(dialogNode().querySelector('.confirm')!.classList.contains('t-info')).toBe(true)
    expect(dialogNode().querySelector('.confirm .n-icon')).not.toBeNull()
    expect(document.activeElement).toBe(dialogNode().querySelector('.cancel'))
  })

  it('enlaza el mensaje como descripción del diálogo, con el foco en cancelar', async () => {
    mountHosts(NebulaConfirm)
    confirm({ title: '¿Borrar?', message: 'No se puede deshacer' })
    await settle()
    const id = dialogNode().getAttribute('aria-describedby')!
    expect(document.getElementById(id)?.textContent).toBe('No se puede deshacer')
    expect(document.activeElement).toBe(dialogNode().querySelector('.cancel'))
  })

  it('sin mensaje no declara descripción', async () => {
    mountHosts(NebulaConfirm)
    confirm({ title: 'x' })
    await settle()
    expect(dialogNode().hasAttribute('aria-describedby')).toBe(false)
  })

  it('sin mensaje conserva el icono y no dibuja párrafo; el tono error marca el botón de peligro', async () => {
    mountHosts(NebulaConfirm)
    confirm({ title: 'Eliminar', tone: 'error', confirmLabel: 'Eliminar ya', cancelLabel: 'Conservar' })
    await settle()
    expect(dialogNode().querySelector('.message')).toBeNull()
    expect(dialogNode().querySelector('.accept')!.classList.contains('danger')).toBe(true)
    expect([text('.accept'), text('.cancel')]).toEqual(['Eliminar ya', 'Conservar'])
  })

  it.each([
    ['aceptar', () => press('.accept'), true],
    ['cancelar', () => press('.cancel'), false],
    ['la X', () => press('.dh button'), false],
    ['Escape', () => void escape(), false],
    ['el velo', () => document.body.querySelector<HTMLElement>('.scrim')!.click(), false],
  ])('con %s resuelve y devuelve el foco a quien lo abrió', async (_name, act, expected) => {
    mountHosts(NebulaConfirm)
    const opener = focusedButton()
    const answer = confirm({ title: 'x' })
    await settle()
    act()
    await expect(answer).resolves.toBe(expected)
    await settle()
    expect(dialogNodes()).toHaveLength(0)
    expect(document.activeElement).toBe(opener)
  })

  it('dos seguidas se muestran una tras otra y el foco vuelve al origen', async () => {
    mountHosts(NebulaConfirm)
    const opener = focusedButton()
    const first = confirm({ title: 'uno' })
    const second = confirm({ title: 'dos' })
    await settle()
    expect([dialogNodes().length, dialogNode().getAttribute('aria-label')]).toEqual([1, 'uno'])
    press('.accept')
    await settle()
    expect([dialogNodes().length, dialogNode().getAttribute('aria-label')]).toEqual([1, 'dos'])
    press('.cancel')
    await expect(Promise.all([first, second])).resolves.toEqual([true, false])
    await settle()
    expect(document.activeElement).toBe(opener)
  })

  it.each([
    ['petición y luego confirmación', () => [prompt({ title: 'p' }), confirm({ title: 'c' })] as const, ['.cancel', '.accept']],
    ['confirmación y luego petición', () => [confirm({ title: 'c' }), prompt({ title: 'p' })] as const, ['.accept', '.cancel']],
  ])('encoladas como %s devuelven el foco al origen', async (_name, open, buttons) => {
    mountHosts(NebulaConfirm, NebulaPrompt)
    const opener = focusedButton()
    const answers = open()
    for (const button of buttons) {
      await settle()
      expect(dialogNodes()).toHaveLength(1)
      press(button)
    }
    await Promise.all(answers)
    await settle()
    expect(document.activeElement).toBe(opener)
  })

  it('si el foco ya se perdió al encolar, al cerrar vuelve al origen', async () => {
    mountHosts(NebulaConfirm)
    const opener = focusedButton()
    confirm({ title: 'x' })
    opener.blur()
    await settle()
    press('.accept')
    await settle()
    expect(document.activeElement).toBe(opener)
  })

  it('sobre una ventana abierta después del anfitrión queda encima y Escape solo cierra la confirmación', async () => {
    const open = ref(false)
    mount(
      defineComponent({
        render: () => [h(NebulaConfirm), h(NebulaDialog, { modelValue: open.value, title: 'Fondo', 'onUpdate:modelValue': (v: boolean) => (open.value = v) })],
      }),
      { attachTo: document.body, global: { stubs: { transition: false } } },
    )
    open.value = true
    await settle()
    const answer = confirm({ title: 'Encima' })
    await settle()
    const level = (label: string) =>
      Number(/\+ (\d+)/.exec(document.body.querySelector<HTMLElement>(`[aria-label="${label}"]`)!.parentElement!.style.zIndex)![1])
    expect(level('Encima')).toBeGreaterThan(level('Fondo'))
    escape()
    await expect(answer).resolves.toBe(false)
    await settle()
    expect(dialogNodes().map((node) => node.getAttribute('aria-label'))).toEqual(['Fondo'])
    expect(open.value).toBe(true)
  })

  it('en inglés los botones dicen Accept y Cancel', async () => {
    setLocale('en')
    mountHosts(NebulaConfirm)
    confirm({ title: 'x' })
    await settle()
    expect([text('.accept'), text('.cancel')]).toEqual(['Accept', 'Cancel'])
  })
})

describe('NebulaConfirm con un menú encima', () => {
  it('Escape cierra solo el menú y el segundo resuelve la confirmación cancelada', async () => {
    mountHosts(NebulaGlassMenu, NebulaConfirm)
    const answer = confirm({ title: 'Encima' })
    await settle()
    openMenu([{ label: 'Uno' }], 10, 10)
    await settle()
    escape()
    await settle()
    expect(menu.open).toBe(false)
    expect(dialogNodes().map((node) => node.getAttribute('aria-label'))).toEqual(['Encima'])
    escape()
    await expect(answer).resolves.toBe(false)
  })
})
