import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { mount, type VueWrapper } from '@vue/test-utils'
import { nextTick } from 'vue'
import NebulaIcon from '../src/components/NebulaIcon.vue'
import NebulaOtpInput from '../src/components/NebulaOtpInput.vue'
import { createI18n } from '../src/utils/i18n'
import { echoI18n, provideI18n } from './support/echo-i18n'

let wrapper: VueWrapper | undefined
afterEach(() => {
  wrapper?.unmount()
  wrapper = undefined
  document.body.innerHTML = ''
})

function otp(props: Record<string, unknown> = {}, global: Record<string, unknown> = {}) {
  wrapper = mount(NebulaOtpInput, {
    props: { label: 'Código', modelValue: '', 'onUpdate:modelValue': (value: unknown) => wrapper!.setProps({ modelValue: value as string }), ...props },
    global,
    attachTo: document.body,
  })
  return wrapper
}
const cells = (w: VueWrapper) => w.findAll('input')
const values = (w: VueWrapper) =>
  cells(w)
    .map((cell) => (cell.element as HTMLInputElement).value)
    .join('')
const models = (w: VueWrapper) => w.emitted('update:modelValue')?.map((args) => args[0])
const completes = (w: VueWrapper) => w.emitted('complete')?.map((args) => args[0])
const settle = async () => {
  for (let index = 0; index < 3; index += 1) await nextTick()
}
const typeAt = async (w: VueWrapper, index: number, text: string) => {
  await cells(w)[index].setValue(text)
  await settle()
}
const typeCode = async (w: VueWrapper, code: string) => {
  for (const char of code) {
    const index = cells(w).findIndex((cell) => cell.element === document.activeElement)
    await typeAt(w, index < 0 ? 0 : index, char)
  }
}
const key = async (w: VueWrapper, index: number, name: string) => {
  const event = new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true })
  cells(w)[index].element.dispatchEvent(event)
  await settle()
  return event
}
const paste = async (w: VueWrapper, index: number, text: string) => {
  const event = new Event('paste', { bubbles: true, cancelable: true })
  Object.defineProperty(event, 'clipboardData', { value: { getData: () => text } })
  cells(w)[index].element.dispatchEvent(event)
  await settle()
  return event
}
const focused = (w: VueWrapper) => cells(w).findIndex((cell) => cell.element === document.activeElement)

describe('NebulaOtpInput escritura', () => {
  it('un carácter inválido se descarta y el foco no avanza', async () => {
    const w = otp()
    cells(w)[0].element.focus()
    await typeAt(w, 0, 'a')
    expect(models(w)).toBeUndefined()
    expect(values(w)).toBe('')
  })

  it('«12a4» ignora la «a»', async () => {
    const w = otp()
    cells(w)[0].element.focus()
    await typeCode(w, '12a4')
    expect(values(w)).toBe('124')
    expect(focused(w)).toBe(3)
  })

  it('escribir 123456 avanza el foco y emite complete una sola vez', async () => {
    const w = otp()
    cells(w)[0].element.focus()
    await typeCode(w, '123456')
    expect(values(w)).toBe('123456')
    expect(completes(w)).toEqual(['123456'])
    expect(focused(w)).toBe(5)
  })

  it('reescribir el último dígito con el mismo valor no repite complete', async () => {
    const w = otp({ modelValue: '12345' })
    await typeAt(w, 5, '6')
    await typeAt(w, 5, '6')
    expect(completes(w)).toEqual(['123456'])
  })

  it('un código completo distinto vuelve a emitir complete', async () => {
    const w = otp({ modelValue: '12345' })
    await typeAt(w, 5, '6')
    await typeAt(w, 5, '7')
    expect(completes(w)).toEqual(['123456', '123457'])
  })

  it('escribir sobre una casilla llena reemplaza su dígito', async () => {
    const w = otp({ modelValue: '123' })
    await typeAt(w, 1, '29')
    expect(models(w)).toEqual(['193'])
  })

  it('H1: enfocar una casilla vacía posterior no devuelve el foco, así Tab puede salir', async () => {
    const w = otp({ modelValue: '12' })
    for (const index of [3, 4, 5]) {
      cells(w)[index].element.focus()
      await cells(w)[index].trigger('focus')
      await settle()
      expect(focused(w)).toBe(index)
    }
  })

  it('un clic más allá de la primera vacía lleva el foco a ella y antes de ella no', async () => {
    const w = otp({ modelValue: '12' })
    cells(w)[5].element.focus()
    await cells(w)[5].trigger('click')
    await settle()
    expect(focused(w)).toBe(2)
    cells(w)[1].element.focus()
    await cells(w)[1].trigger('click')
    await settle()
    expect(focused(w)).toBe(1)
  })

  it('en alfanumérico acepta letras y en numérico no', async () => {
    const w = otp({ inputType: 'alphanumeric', length: 4 })
    cells(w)[0].element.focus()
    await typeCode(w, 'a1-B')
    expect(values(w)).toBe('a1B')
    expect(cells(w)[0].attributes('inputmode')).toBe('text')
    wrapper!.unmount()
    expect(cells(otp()).map((cell) => cell.attributes('inputmode'))[0]).toBe('numeric')
  })

  it('un modelValue con basura muestra solo los caracteres válidos hasta la longitud', () => {
    expect(values(otp({ modelValue: '12-34 5678', length: 6 }))).toBe('123456')
  })
})

describe('NebulaOtpInput teclas', () => {
  it('Backspace en la primera casilla vacía no hace nada', async () => {
    const w = otp()
    const event = await key(w, 0, 'Backspace')
    expect(event.defaultPrevented).toBe(true)
    expect(models(w)).toBeUndefined()
  })

  it('Backspace en una casilla vacía retrocede y borra la anterior', async () => {
    const w = otp({ modelValue: '123' })
    await key(w, 3, 'Backspace')
    expect(models(w)).toEqual(['12'])
    expect(focused(w)).toBe(2)
  })

  it('Backspace en una casilla llena la borra y recorre las siguientes', async () => {
    const w = otp({ modelValue: '123' })
    await key(w, 1, 'Backspace')
    expect(models(w)).toEqual(['13'])
    expect(focused(w)).toBe(1)
  })

  it('Delete borra la casilla enfocada', async () => {
    const w = otp({ modelValue: '123' })
    await key(w, 0, 'Delete')
    expect(models(w)).toEqual(['23'])
  })

  it('← y → mueven el foco sin pasar de la primera vacía', async () => {
    const w = otp({ modelValue: '12' })
    cells(w)[1].element.focus()
    await key(w, 1, 'ArrowLeft')
    expect(focused(w)).toBe(0)
    await key(w, 0, 'ArrowLeft')
    expect(focused(w)).toBe(0)
    await key(w, 0, 'ArrowRight')
    await key(w, 1, 'ArrowRight')
    await key(w, 2, 'ArrowRight')
    expect(focused(w)).toBe(2)
  })

  it('Home y End van a la primera y a la primera vacía', async () => {
    const w = otp({ modelValue: '123' })
    await key(w, 2, 'Home')
    expect(focused(w)).toBe(0)
    await key(w, 0, 'End')
    expect(focused(w)).toBe(3)
  })

  it('otra tecla no se intercepta', async () => {
    expect((await key(otp(), 0, 'a')).defaultPrevented).toBe(false)
  })
})

describe('NebulaOtpInput pegado', () => {
  it('«123 456» con espacios llena las seis y emite complete', async () => {
    const w = otp()
    const event = await paste(w, 0, '123 456')
    expect(event.defaultPrevented).toBe(true)
    expect(models(w)).toEqual(['123456'])
    expect(completes(w)).toEqual(['123456'])
  })

  it('un pegado largo se recorta a la longitud', async () => {
    const w = otp()
    await paste(w, 0, '12-34-56-78')
    expect(models(w)).toEqual(['123456'])
  })

  it('un pegado corto desde la casilla activa no completa', async () => {
    const w = otp({ modelValue: '12' })
    await paste(w, 2, '34')
    expect(models(w)).toEqual(['1234'])
    expect(completes(w)).toBeUndefined()
    expect(focused(w)).toBe(4)
  })

  it('un pegado solo con basura no cambia nada', async () => {
    const w = otp()
    await paste(w, 0, 'abc --')
    expect(models(w)).toBeUndefined()
  })

  it('un pegado sin datos no falla', async () => {
    const w = otp()
    const event = new Event('paste', { bubbles: true, cancelable: true })
    cells(w)[0].element.dispatchEvent(event)
    expect(models(w)).toBeUndefined()
  })

  it('el autocompletado que llena una casilla con todo el código lo reparte', async () => {
    const w = otp()
    await typeAt(w, 0, '654321')
    expect(models(w)).toEqual(['654321'])
    expect(completes(w)).toEqual(['654321'])
  })
})

describe('NebulaOtpInput estado y ARIA', () => {
  it('con error true usa el mensaje genérico con alerta, icono e inválido', () => {
    const w = otp({ error: true })
    const note = w.find('[role=alert]')
    expect(note.text()).toBe('El código no es válido.')
    expect(note.findComponent(NebulaIcon).props('name')).toBe('warning')
    expect(cells(w).every((cell) => cell.attributes('aria-invalid') === 'true')).toBe(true)
    expect(w.find('[role=group]').attributes('aria-describedby')).toBe(note.attributes('id'))
  })

  it('con error de texto muestra ese texto', () => {
    expect(otp({ error: 'Código vencido' }).find('[role=alert]').text()).toBe('Código vencido')
  })

  it('sin error no hay alerta ni marca inválida', () => {
    const w = otp({ error: false })
    expect(w.find('[role=alert]').exists()).toBe(false)
    expect(cells(w)[0].attributes('aria-invalid')).toBeUndefined()
    expect(w.find('[role=group]').attributes('aria-describedby')).toBeUndefined()
  })

  it('cada casilla dice «Dígito n de m», usa cifras tabulares y solo la primera autocompleta el código', () => {
    const w = otp({ length: 4 })
    expect(cells(w).map((cell) => cell.attributes('aria-label'))).toEqual(['Dígito 1 de 4', 'Dígito 2 de 4', 'Dígito 3 de 4', 'Dígito 4 de 4'])
    expect(cells(w).every((cell) => cell.classes().includes('n-num'))).toBe(true)
    expect(cells(w).map((cell) => cell.attributes('autocomplete'))).toEqual(['one-time-code', 'off', 'off', 'off'])
    expect(w.find('[role=group]').attributes('aria-labelledby')).toBe(w.find('.otp-label').attributes('id'))
  })

  it('una longitud no válida se acota a una casilla', () => {
    expect(cells(otp({ length: 0 }))).toHaveLength(1)
  })

  it('deshabilitado deshabilita las casillas', () => {
    expect(cells(otp({ disabled: true })).every((cell) => cell.attributes('disabled') !== undefined)).toBe(true)
  })

  it('con el diccionario eco y en inglés los textos salen del diccionario', () => {
    const w = otp({ error: true, length: 2 }, { provide: provideI18n(echoI18n) })
    expect(cells(w)[1].attributes('aria-label')).toBe('⟦nebula.otp.digit {"n":2,"m":2}⟧')
    expect(w.find('[role=alert]').text()).toBe('⟦nebula.otp.error⟧')
    wrapper!.unmount()
    const en = otp({ error: true, length: 2 }, { provide: provideI18n(createI18n({ locale: 'en' })) })
    expect(cells(en)[0].attributes('aria-label')).toBe('Digit 1 of 2')
    expect(en.find('[role=alert]').text()).toBe('The code is not valid.')
  })

  it('no usa red, almacenamiento ni Lucide directo', () => {
    expect(readFileSync(resolve(import.meta.dirname, '../src/components/NebulaOtpInput.vue'), 'utf8')).not.toMatch(/fetch|localStorage|sessionStorage|lucide/)
  })
})

describe('NebulaOtpInput camino feliz', () => {
  it('pegar el código completo en la primera casilla', async () => {
    const w = otp()
    await paste(w, 0, '482913')
    expect(values(w)).toBe('482913')
    expect(completes(w)).toEqual(['482913'])
  })
})

describe('NebulaOtpInput regresiones de la segunda auditoría', () => {
  it.each([
    ['482913', '482000'],
    ['1', '123456'],
  ])('H3: el autorrelleno sobre «%s» deja el código «%s»', async (initial, filled) => {
    const w = otp({ modelValue: initial })
    await typeAt(w, 0, filled)
    expect(models(w)).toEqual([filled])
    expect(values(w)).toBe(filled)
  })

  it.each(['51', '15'])('H3: teclear sobre una casilla llena («%s») reemplaza solo ese dígito', async (typed) => {
    const w = otp({ modelValue: '123456' })
    await typeAt(w, 0, typed)
    expect(models(w)).toEqual(['523456'])
  })

  it('H4: tras vaciar el valor desde la aplicación, el mismo código vuelve a emitir complete', async () => {
    const w = otp()
    await paste(w, 0, '111111')
    await w.setProps({ modelValue: '' })
    await settle()
    await paste(w, 0, '111111')
    expect(completes(w)).toEqual(['111111', '111111'])
  })

  it('H4: borrar el último dígito y reescribirlo vuelve a emitir complete', async () => {
    const w = otp({ modelValue: '12345' })
    await typeAt(w, 5, '6')
    await key(w, 5, 'Backspace')
    await typeAt(w, 5, '6')
    expect(completes(w)).toEqual(['123456', '123456'])
  })

  it('H11: pegar menos caracteres conserva el resto del código', async () => {
    const w = otp({ modelValue: '123456' })
    await paste(w, 0, '9')
    expect(models(w)).toEqual(['923456'])
    await paste(w, 2, '78')
    expect(models(w)).toEqual(['923456', '927856'])
  })
})

describe('NebulaOtpInput código completo en cualquier casilla', () => {
  it.each([1, 2, 5])('C1: pegar un código completo en la casilla %i reemplaza todo', async (index) => {
    const w = otp({ modelValue: '12' })
    await paste(w, index, '654321')
    expect(models(w)).toEqual(['654321'])
    expect(completes(w)).toEqual(['654321'])
  })

  it('C1: escribir de golpe un código completo en otra casilla también lo reemplaza', async () => {
    const w = otp({ modelValue: '12' })
    await typeAt(w, 2, '654321')
    expect(models(w)).toEqual(['654321'])
  })
})
