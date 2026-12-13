import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import { NebulaPagination, registerRegion } from '../src'
import { setLocale } from '../src/utils/i18n'
import { clampPage, pageCount, pageItems } from '../src/utils/pageRange'

registerRegion({ id: 'test-de-pagination', locale: 'de-DE', currency: 'EUR', firstDayOfWeek: 1 })

const pagination = (props: Record<string, unknown> = {}) => mount(NebulaPagination, { props: { total: 30, pageSize: 8, ...props }, attachTo: document.body })
type Wrapper = ReturnType<typeof pagination>

const summary = (wrapper: Wrapper) => wrapper.find('.summary').text()
const pageButtons = (wrapper: Wrapper) => wrapper.findAll('button.page').map((button) => button.text())
const previous = (wrapper: Wrapper) => wrapper.find('button.previous')
const next = (wrapper: Wrapper) => wrapper.find('button.next')
const jumpTo = async (wrapper: Wrapper, text: string) => {
  const input = wrapper.find('input')
  await input.setValue(text)
  await input.trigger('keydown', { key: 'Enter' })
}
const chooseSize = async (wrapper: Wrapper, label: string) => {
  await wrapper.find('button.control').trigger('click')
  await nextTick()
  const option = [...document.body.querySelectorAll<HTMLElement>('[role=option]')].find((item) => item.textContent!.includes(label))!
  option.click()
  await nextTick()
}

afterEach(() => {
  setLocale('es')
  document.body.innerHTML = ''
})

describe('utils/pageRange', () => {
  it.each([
    [0, 8, 1],
    [-3, 8, 1],
    [Number.NaN, 8, 1],
    [30, 0, 1],
    [30, 8, 4],
    [32, 8, 4],
    [33, 8, 5],
  ])('con %s filas de %s en %s hay %s paginas', (total, size, pages) => {
    expect(pageCount(total, size)).toBe(pages)
  })

  it.each([
    [0, 1],
    [-2, 1],
    [Number.NaN, 1],
    [2.9, 2],
    [9, 4],
  ])('acota la pagina %s a %s de 4', (page, expected) => {
    expect(clampPage(page, 4)).toBe(expected)
  })

  it('muestra todas hasta 7 paginas y con elipsis a partir de 8', () => {
    expect(pageItems(1, 7)).toEqual([1, 2, 3, 4, 5, 6, 7])
    expect(pageItems(4, 15)).toEqual([1, 2, 3, 4, 5, 'after', 15])
    expect(pageItems(5, 15)).toEqual([1, 'before', 4, 5, 6, 'after', 15])
    expect(pageItems(11, 15)).toEqual([1, 'before', 10, 11, 12, 'after', 15])
    expect(pageItems(12, 15)).toEqual([1, 'before', 11, 12, 13, 14, 15])
  })
})

describe('NebulaPagination', () => {
  it.each([
    [0, '0 de 0', false],
    [4, '4 de 4', false],
    [5, '1–5 de 5', true],
    [6, '1–5 de 6', true],
  ])('con %s filas muestra «%s» y controles: %s', (total, text, controls) => {
    const wrapper = pagination({ total, pageSize: 5, jump: true })
    expect(summary(wrapper)).toBe(text)
    expect(wrapper.find('.summary').attributes('role')).toBe('status')
    for (const selector of ['nav', '.size', '.jump']) expect(wrapper.find(selector).exists()).toBe(controls)
  })

  it('pinta 4 paginas, marca la actual y avanza', async () => {
    const wrapper = pagination()
    expect(pageButtons(wrapper)).toEqual(['1', '2', '3', '4'])
    expect(previous(wrapper).attributes('disabled')).toBeDefined()
    expect(wrapper.find('[aria-current=page]').text()).toBe('1')
    await next(wrapper).trigger('click')
    expect(wrapper.emitted('update:page')).toEqual([[2]])
    expect(wrapper.find('[aria-current=page]').text()).toBe('2')
    expect(summary(wrapper)).toBe('9–16 de 30')
    await previous(wrapper).trigger('click')
    expect(wrapper.emitted('update:page')!.at(-1)).toEqual([1])
  })

  it('el boton de la pagina actual no emite y la ultima deshabilita Siguiente', async () => {
    const wrapper = pagination({ page: 4 })
    await wrapper.find('button.page.on').trigger('click')
    expect(wrapper.emitted('update:page')).toBeUndefined()
    expect(next(wrapper).attributes('disabled')).toBeDefined()
    expect(summary(wrapper)).toBe('25–30 de 30')
  })

  it('con muchas paginas pinta elipsis ocultas al lector', () => {
    const wrapper = pagination({ total: 120, page: 7 })
    expect(pageButtons(wrapper)).toEqual(['1', '6', '7', '8', '15'])
    expect(wrapper.findAll('.gap').map((gap) => gap.attributes('aria-hidden'))).toEqual(['true', 'true'])
  })

  it('acota la pagina cuando baja el total y no la toca mientras no hay filas', async () => {
    const wrapper = pagination({ page: 4 })
    await wrapper.setProps({ total: 10 })
    expect(wrapper.emitted('update:page')).toEqual([[2]])
    await wrapper.setProps({ total: 0, page: 2 })
    expect(wrapper.emitted('update:page')).toHaveLength(1)
  })

  it('acota al montar una pagina fuera de rango', () => {
    expect(pagination({ page: 9 }).emitted('update:page')).toEqual([[4]])
    expect(pagination({ total: 0, page: 9 }).emitted('update:page')).toBeUndefined()
  })

  it('cambiar el tamaño emite el numero y vuelve a la pagina 1', async () => {
    const wrapper = pagination({ page: 3 })
    await chooseSize(wrapper, '12 por página')
    expect(wrapper.emitted('update:pageSize')).toEqual([[12]])
    expect(wrapper.emitted('update:page')).toEqual([[1]])
  })

  it('ofrece 5, 8 y 12 y acepta un tamaño ajeno para calcular', async () => {
    const wrapper = pagination({ pageSize: 10 })
    expect(pageButtons(wrapper)).toEqual(['1', '2', '3'])
    await wrapper.find('button.control').trigger('click')
    await nextTick()
    expect([...document.body.querySelectorAll('[role=option]')].map((item) => item.textContent!.trim())).toEqual([
      '5 por página',
      '8 por página',
      '10 por página',
      '12 por página',
    ])
  })

  it('un tamaño no valido usa 5', () => {
    expect(summary(pagination({ pageSize: 0 }))).toBe('1–5 de 30')
  })

  it.each([
    ['99', 4],
    ['0', 1],
    ['-3', 1],
  ])('el salto a «%s» lleva a la %s y lo avisa', async (text, page) => {
    const wrapper = pagination({ jump: true, page: 2 })
    await jumpTo(wrapper, text)
    expect(wrapper.emitted('update:page')).toEqual([[page]])
    expect(wrapper.find('.notice').text()).toBe(`Las páginas van de 1 a 4; se muestra la ${page}`)
    expect(wrapper.find('input').element.value).toBe(String(page))
  })

  it.each(['', 'abc', '2.5', '1e3'])('el salto a «%s» no emite', async (text) => {
    const wrapper = pagination({ jump: true })
    await jumpTo(wrapper, text)
    expect(wrapper.emitted('update:page')).toBeUndefined()
  })

  it('un salto valido no avisa y navegar borra el aviso anterior', async () => {
    const wrapper = pagination({ jump: true })
    await jumpTo(wrapper, ' 3 ')
    expect(wrapper.emitted('update:page')).toEqual([[3]])
    expect(wrapper.find('.notice').text()).toBe('')
    await jumpTo(wrapper, '40')
    await previous(wrapper).trigger('click')
    expect(wrapper.find('.notice').text()).toBe('')
  })

  it('formatea cifras por region', () => {
    expect(summary(pagination({ total: 12345 }))).toBe('1–8 de 12,345')
    expect(summary(pagination({ total: 12345, region: 'test-de-pagination' }))).toBe('1–8 de 12.345')
  })

  it('usa el diccionario en español e ingles', async () => {
    const texts = async () => {
      const wrapper = pagination({ jump: true })
      await jumpTo(wrapper, '9')
      return [
        wrapper.find('nav').attributes('aria-label'),
        previous(wrapper).attributes('aria-label'),
        next(wrapper).attributes('aria-label'),
        wrapper.find('button.page').attributes('aria-label'),
        wrapper.find('.size label').text(),
        wrapper.find('button.control').text(),
        wrapper.find('.jump label').text(),
        summary(wrapper),
        wrapper.find('.notice').text(),
      ]
    }
    expect(await texts()).toEqual([
      'Paginación',
      'Página anterior',
      'Página siguiente',
      'Página 1',
      'Filas por página',
      '8 por página',
      'Ir a la página',
      '25–30 de 30',
      'Las páginas van de 1 a 4; se muestra la 4',
    ])
    setLocale('en')
    expect(await texts()).toEqual([
      'Pagination',
      'Previous page',
      'Next page',
      'Page 1',
      'Rows per page',
      '8 per page',
      'Go to page',
      '25–30 of 30',
      'Pages go from 1 to 4; showing 4',
    ])
    expect(summary(pagination({ total: 3 }))).toBe('3 of 3')
  })
})

describe('NebulaPagination: regresiones', () => {
  it.each([
    ['button.next', 1],
    ['button.previous', 2],
  ])('al deshabilitarse %s el foco pasa a la pagina actual', async (selector, page) => {
    const wrapper = pagination({ total: 16, page })
    const button = wrapper.find<HTMLButtonElement>(selector)
    button.element.focus()
    await button.trigger('click')
    await nextTick()
    expect(document.activeElement).toBe(wrapper.find('button.page.on').element)
  })

  it('borra el aviso de rango al cambiar el tamaño', async () => {
    const wrapper = pagination({ jump: true })
    await jumpTo(wrapper, '99')
    expect(wrapper.find('.notice').text()).not.toBe('')
    await wrapper.setProps({ pageSize: 12 })
    expect(wrapper.find('.notice').text()).toBe('')
  })

  it.each(['+3', '1e2', '１２', 'abc', '2.5'])('el salto a «%s» avisa en lugar de dejar el aviso anterior', async (text) => {
    const wrapper = pagination({ jump: true })
    await jumpTo(wrapper, '99')
    await jumpTo(wrapper, text)
    expect(wrapper.find('.notice').text()).toBe('Escribe un número de página del 1 al 4')
    expect(wrapper.find('button.page.on').text()).toBe('4')
  })

  it('el salto a «0» avisa del rango y un salto vacio borra el aviso', async () => {
    const wrapper = pagination({ jump: true })
    await jumpTo(wrapper, '0')
    expect(wrapper.find('.notice').text()).toBe('Las páginas van de 1 a 4; se muestra la 1')
    await jumpTo(wrapper, '  ')
    expect(wrapper.find('.notice').text()).toBe('')
  })

  it('muestra el tamaño actual aunque no este entre las opciones', () => {
    const wrapper = pagination({ pageSize: 7, pageSizeOptions: [5, 12] })
    expect(wrapper.find('button.control .val').text()).toBe('7 por página')
  })
})
