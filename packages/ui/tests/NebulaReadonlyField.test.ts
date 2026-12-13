import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { NebulaReadonlyField } from '../src'
import { setLocale } from '../src/utils/i18n'
import { setRegion } from '../src/utils/region'

const readonly = (value?: unknown) => mount(NebulaReadonlyField, { props: { label: 'Dato', value: value as string } })

afterEach(() => {
  setLocale('es')
  setRegion('mx')
})

describe('NebulaReadonlyField', () => {
  it('asocia término y definición', () => {
    const wrapper = readonly('Ana')
    expect(wrapper.find('dl > dt').text()).toBe('Dato')
    expect(wrapper.find('dl > dd').text()).toBe('Ana')
    expect(wrapper.find('dd').classes()).not.toContain('n-num')
    expect(wrapper.find('dd').classes()).not.toContain('is-empty')
  })

  it.each([null, undefined, '', Number.NaN, new Date('x')])('muestra el texto de vacío con %s', (value) => {
    const cell = readonly(value).find('dd')
    expect(cell.text()).toBe('Sin valor')
    expect(cell.classes()).toContain('is-empty')
    expect(cell.classes()).not.toContain('n-num')
  })

  it('traduce el texto de vacío', async () => {
    const wrapper = readonly(null)
    setLocale('en')
    await wrapper.vm.$nextTick()
    expect(wrapper.find('dd').text()).toBe('No value')
  })

  it('muestra el cero como cifra', () => {
    const cell = readonly(0).find('dd')
    expect(cell.text()).toBe('0')
    expect(cell.classes()).toContain('n-num')
  })

  it.each([
    ['mx', '1,234.5', '5/3/2026'],
    ['us', '1,234.5', '3/5/2026'],
    ['ca', '1,234.5', '2026-03-05'],
  ])('formatea número y fecha en la región %s', (region, number, date) => {
    setRegion(region)
    expect(readonly(1234.5).find('dd').text()).toBe(number)
    expect(
      readonly(new Date(2026, 2, 5, 12))
        .find('dd')
        .text(),
    ).toBe(date)
  })

  it('reformatea al cambiar de región', async () => {
    const wrapper = readonly(new Date(2026, 2, 5, 12))
    setRegion('us')
    await wrapper.vm.$nextTick()
    expect(wrapper.find('dd').text()).toBe('3/5/2026')
  })
})
