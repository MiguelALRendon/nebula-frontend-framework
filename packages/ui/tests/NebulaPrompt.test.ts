import { afterEach, describe, expect, it } from 'vitest'
import { enableAutoUnmount } from '@vue/test-utils'
import NebulaPrompt from '../src/components/NebulaPrompt.vue'
import { prompt, resetDialogs, type PromptOptions } from '../src/stores/dialogs'
import { setLocale } from '../src/utils/i18n'
import { dialogNode, dialogNodes, escape, focusedButton, mountHosts, press, settle } from './support/dialog-hosts'

enableAutoUnmount(afterEach)
afterEach(async () => {
  resetDialogs()
  await settle()
  setLocale('es')
  document.body.innerHTML = ''
})

const input = () => dialogNode().querySelector('input')!
const message = () => dialogNode().textContent
const required: PromptOptions['validate'] = (value) => (value ? null : 'Requerido')

async function ask(options: PromptOptions) {
  mountHosts(NebulaPrompt)
  let result: string | null | undefined
  const answer = prompt(options).then((value) => (result = value))
  await settle()
  return { answer, result: () => result }
}

async function type(value: string) {
  input().value = value
  input().dispatchEvent(new Event('input'))
  await settle()
}

async function submit() {
  dialogNode()
    .querySelector('form')!
    .dispatchEvent(new Event('submit', { cancelable: true }))
  await settle()
}

describe('NebulaPrompt', () => {
  it('enfoca el campo, usa el título como etiqueta y enlaza el botón de aceptar con el formulario', async () => {
    await ask({ title: 'Nombre' })
    expect(document.activeElement).toBe(input())
    expect(dialogNode().querySelector('label')!.textContent).toContain('Nombre')
    expect(dialogNode().querySelector('.accept')!.getAttribute('form')).toBe(dialogNode().querySelector('form')!.id)
  })

  it('usa la etiqueta y el valor por defecto', async () => {
    const { answer, result } = await ask({ title: 'Renombrar', label: 'Nuevo nombre', defaultValue: 'Ana' })
    expect(dialogNode().querySelector('label')!.textContent).toContain('Nuevo nombre')
    expect(input().value).toBe('Ana')
    await submit()
    await answer
    expect(result()).toBe('Ana')
  })

  it('un valor inválido muestra el mensaje enlazado al campo y no cierra', async () => {
    const { answer, result } = await ask({ title: 'Nombre', validate: required })
    await submit()
    expect(result()).toBeUndefined()
    expect(message()).toContain('Requerido')
    expect(dialogNode().querySelector(`[id="${input().getAttribute('aria-describedby')}"]`)!.textContent).toContain('Requerido')
    await type('Ana')
    await submit()
    await answer
    expect(result()).toBe('Ana')
    await settle()
    expect(dialogNodes()).toHaveLength(0)
  })

  it('una validación que lanza muestra «Valor no válido» y no cierra', async () => {
    const { result } = await ask({
      title: 'x',
      validate: () => {
        throw new Error('boom')
      },
    })
    await submit()
    expect(message()).toContain('Valor no válido')
    expect([result(), dialogNodes().length]).toEqual([undefined, 1])
  })

  it('cada petición empieza sin el valor ni el error de la anterior', async () => {
    await ask({ title: 'uno', validate: required })
    prompt({ title: 'dos' })
    await submit()
    await type('x')
    await submit()
    expect([dialogNode().getAttribute('aria-label'), input().value]).toEqual(['dos', ''])
    expect(message()).not.toContain('Requerido')
  })

  it.each([
    ['cancelar', () => press('.cancel')],
    ['la X', () => press('.dh button')],
    ['Escape', () => void escape()],
  ])('con %s resuelve null y devuelve el foco', async (_name, act) => {
    const opener = focusedButton()
    const { answer, result } = await ask({ title: 'x', defaultValue: 'no se entrega' })
    act()
    await answer
    expect(result()).toBeNull()
    await settle()
    expect(document.activeElement).toBe(opener)
  })

  it('un envío después de cerrar no resuelve la petición siguiente', async () => {
    await ask({ title: 'x' })
    const form = dialogNode().querySelector('form')!
    press('.cancel')
    form.dispatchEvent(new Event('submit', { cancelable: true }))
    let next: string | null | undefined
    prompt({ title: 'y' }).then((value) => (next = value))
    form.dispatchEvent(new Event('submit', { cancelable: true }))
    await settle()
    expect(next).toBeUndefined()
  })

  it('en inglés los botones dicen Accept y Cancel', async () => {
    setLocale('en')
    await ask({ title: 'x' })
    expect(['.accept', '.cancel'].map((selector) => dialogNode().querySelector(selector)!.textContent!.trim())).toEqual(['Accept', 'Cancel'])
  })
})
