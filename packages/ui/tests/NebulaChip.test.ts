import { afterEach, describe, expect, it } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import NebulaChip from '../src/components/NebulaChip.vue'
import { setLocale } from '../src/utils/i18n'

enableAutoUnmount(afterEach)
afterEach(() => setLocale('es'))

const chip = async (props: Record<string, unknown> = {}, slot?: string) => {
  const view = mount(NebulaChip, { props, slots: slot ? { default: slot } : {} })
  await nextTick()
  return view
}
const main = (view: Awaited<ReturnType<typeof chip>>) => view.find('.chip-main')
const remover = (view: Awaited<ReturnType<typeof chip>>) => view.find('.tag-chip-remove')

describe('NebulaChip', () => {
  it('deshabilitado no alterna ni se quita, tampoco con el teclado', async () => {
    const view = await chip({ selectable: true, removable: true, disabled: true }, 'x')
    await main(view).trigger('click')
    await main(view).trigger('keydown', { key: 'Delete' })
    await remover(view).trigger('click')
    expect(view.emitted()['update:selected']).toBeUndefined()
    expect(view.emitted('remove')).toBeUndefined()
    expect(main(view).attributes('disabled')).toBeDefined()
  })

  it('sin selectable no declara aria-pressed ni emite; sin removable no tiene botón ni responde a Delete', async () => {
    const view = await chip({}, 'x')
    await main(view).trigger('click')
    await main(view).trigger('keydown', { key: 'Delete' })
    expect(main(view).attributes('aria-pressed')).toBeUndefined()
    expect(remover(view).exists()).toBe(false)
    expect(view.emitted()['update:selected']).toBeUndefined()
    expect(view.emitted('remove')).toBeUndefined()
  })

  it('el clic alterna la selección y muestra la marca', async () => {
    const view = await chip({ selectable: true, selected: false }, 'Pendientes')
    await main(view).trigger('click')
    expect(view.emitted('update:selected')).toEqual([[true]])
    await view.setProps({ selected: true })
    expect(main(view).attributes('aria-pressed')).toBe('true')
    expect(view.find('.chip-check').exists()).toBe(true)
    await main(view).trigger('click')
    expect(view.emitted('update:selected')?.[1]).toEqual([false])
  })

  it('quitar no alterna la selección y cada pulsación avisa', async () => {
    const view = await chip({ selectable: true, removable: true }, 'Monterrey')
    await remover(view).trigger('click')
    await remover(view).trigger('click')
    expect(view.emitted('remove')).toHaveLength(2)
    expect(view.emitted()['update:selected']).toBeUndefined()
  })

  it.each(['Delete', 'Backspace'])('%s sobre el chip o su botón de quitar lo quita una sola vez', async (key) => {
    const view = await chip({ removable: true }, 'x')
    await main(view).trigger('keydown', { key })
    expect(view.emitted('remove')).toHaveLength(1)
    await remover(view).trigger('keydown', { key })
    expect(view.emitted('remove')).toHaveLength(2)
  })

  it('la etiqueta de quitar usa label o el texto pintado y se traduce', async () => {
    const view = await chip({ removable: true }, ' Monterrey ')
    expect(remover(view).attributes('aria-label')).toBe('Quitar Monterrey')
    await view.setProps({ label: 'Ciudad' })
    expect(remover(view).attributes('aria-label')).toBe('Quitar Ciudad')
    setLocale('en')
    await nextTick()
    expect(remover(view).attributes('aria-label')).toBe('Remove Ciudad')
  })

  it('sin slot, sub-estado ni label se nombra con el tono y quitar nunca queda sin nombre', async () => {
    const view = await chip({ tone: 'success', removable: true })
    expect(view.find('.chip-text').text()).toBe('Éxito')
    expect(remover(view).attributes('aria-label')).toBe('Quitar Éxito')
    await view.setProps({ label: '' })
    expect(remover(view).attributes('aria-label')).toBe('Quitar Éxito')
  })

  it.each([
    ['cancelado', 't-error', 'Cancelado'],
    ['inventado', 't-info', 'inventado'],
  ])('el sub-estado %s fija tono, icono y texto', async (substate, tone, text) => {
    const view = await chip({ substate, removable: true })
    expect(view.classes()).toContain(tone)
    expect(view.find('.chip-ic').exists()).toBe(true)
    expect(view.find('.chip-text').text()).toBe(text)
    expect(remover(view).attributes('aria-label')).toBe(`Quitar ${text}`)
  })
})
