import { afterEach, describe, expect, it, vi } from 'vitest'
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import NebulaLightbox from '../src/components/NebulaLightbox.vue'
import { icons, registerIcons } from '../src/icons'
import { resetLayers } from '../src/utils/layers'
import { createI18n, NEBULA_I18N } from '../src/utils/i18n'
import { X } from '@lucide/vue'
import { escape, levelOf, node } from './support/layers'

enableAutoUnmount(afterEach)
afterEach(() => {
  resetLayers()
  vi.restoreAllMocks()
  document.body.innerHTML = ''
})

const images = [
  { src: '/a.png', alt: 'Uno', caption: 'Primera' },
  { src: '/b.JPG?v=2#x', alt: 'Dos' },
  { src: '/c.webp', alt: 'Tres' },
]

async function open(props: Record<string, unknown> = {}, slots = {}) {
  const view = mount(NebulaLightbox, { props: { modelValue: true, images, ...props }, slots, attachTo: document.body })
  await flushPromises()
  return view
}

const shown = () => node('img')?.getAttribute('src')
const count = () => node('.lightbox-count')?.textContent
const button = (kind: 'previous' | 'next') => node(`.lightbox-step.${kind}`) as HTMLButtonElement

async function press(key: string, target: Element = node('.lightbox')!): Promise<KeyboardEvent> {
  const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })
  target.dispatchEvent(event)
  await flushPromises()
  return event
}

describe('NebulaLightbox', () => {
  it('cerrado no pinta visor ni velo y no revisa las fuentes', async () => {
    const view = await open({ modelValue: false, images: [{ src: '/a.pdf', alt: 'No' }] })
    expect(node('[role="dialog"]')).toBeNull()
    expect(node('.lightbox-scrim')).toBeNull()
    expect(view.emitted('invalid-source')).toBeUndefined()
  })

  it('es un diálogo modal que muestra la primera imagen, su pie y el contador', async () => {
    await open()
    const panel = node('.lightbox')!
    expect(panel.getAttribute('role')).toBe('dialog')
    expect(panel.getAttribute('aria-modal')).toBe('true')
    expect(panel.getAttribute('aria-label')).toBe('Visor de imágenes')
    expect(shown()).toBe('/a.png')
    expect(node('img')!.getAttribute('alt')).toBe('Uno')
    expect(node('figcaption')!.textContent).toBe('Primera')
    expect(count()).toBe('1 / 3')
    expect(node('.lightbox-count')!.classList).toContain('n-num')
    expect(node('[aria-live="polite"]')!.textContent).toBe('1 de 3')
    expect(node('.lightbox-close')!.getAttribute('aria-label')).toBe('Cerrar visor')
    expect(button('previous').getAttribute('aria-label')).toBe('Imagen anterior')
    expect(button('next').getAttribute('aria-label')).toBe('Imagen siguiente')
    expect(button('previous').disabled).toBe(true)
    expect(button('next').disabled).toBe(false)
  })

  it('toma los textos del idioma inyectado', async () => {
    mount(NebulaLightbox, { props: { modelValue: true, images }, global: { provide: { [NEBULA_I18N as symbol]: createI18n({ locale: 'en' }) } } })
    await flushPromises()
    expect(node('.lightbox')!.getAttribute('aria-label')).toBe('Image viewer')
    expect(node('[aria-live="polite"]')!.textContent).toBe('1 of 3')
    expect(button('next').getAttribute('aria-label')).toBe('Next image')
  })

  it('sin pie declarado no pinta figcaption y el slot recibe imagen e índice', async () => {
    const view = await open({ index: 1 })
    expect(node('figcaption')).toBeNull()
    view.unmount()
    await open({ index: 1 }, { caption: '<template #caption="{ image, index }">{{ index }} {{ image.alt }}</template>' })
    expect(node('figcaption')!.textContent).toBe('1 Dos')
  })

  it('navega con botones y flechas sin pasar de los extremos y avisa del índice', async () => {
    const view = await open()
    await press('ArrowLeft')
    expect(view.emitted('update:index')).toBeUndefined()
    button('next').click()
    await flushPromises()
    expect(count()).toBe('2 / 3')
    expect((await press('ArrowRight')).defaultPrevented).toBe(true)
    expect(count()).toBe('3 / 3')
    await press('ArrowRight')
    expect(count()).toBe('3 / 3')
    button('previous').click()
    await flushPromises()
    expect(view.emitted('update:index')).toEqual([[1], [2], [1]])
  })

  it('ignora otras teclas y las ya consumidas', async () => {
    await open()
    expect((await press('a')).defaultPrevented).toBe(false)
    const consumed = new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true })
    consumed.preventDefault()
    node('.lightbox')!.dispatchEvent(consumed)
    await flushPromises()
    expect(count()).toBe('1 / 3')
  })

  it('al llegar a un extremo pasa el foco al otro botón', async () => {
    await open({ index: 1 })
    button('next').focus()
    button('next').click()
    await flushPromises()
    expect(document.activeElement).toBe(button('previous'))
  })

  it('sigue a la prop index y la conserva cuando deja de declararse', async () => {
    const view = await open({ index: 2 })
    expect(shown()).toBe('/c.webp')
    await view.setProps({ index: 0 })
    expect(shown()).toBe('/a.png')
    await view.setProps({ index: undefined })
    expect(shown()).toBe('/a.png')
    await view.setProps({ index: 99 })
    expect(shown()).toBe('/c.webp')
  })

  it.each(['/a.gif', '/a.avif', '/a.SVG', '/a.jpeg', 'data:image/png;base64,AA', 'DATA:IMAGE/gif;base64,AA'])('admite %s', async (src) => {
    const view = await open({ images: [{ src, alt: 'ok' }] })
    expect(shown()).toBe(src)
    expect(view.emitted('invalid-source')).toBeUndefined()
  })

  it.each([
    { src: '/a.pdf' },
    { src: 'data:application/pdf;base64,AA' },
    { src: 'blob:https://x/1' },
    { src: '/a.pdf?nombre=foto.png' },
    { src: '/a.png', mimeType: 'application/pdf' },
  ])('omite $src $mimeType y lo avisa', async (bad) => {
    const view = await open({ images: [{ alt: 'no', ...bad }, images[0]] })
    expect(view.emitted('invalid-source')).toEqual([[0]])
    expect(shown()).toBe('/a.png')
    expect(count()).toBe('1 / 1')
  })

  it('el tipo declarado permite fuentes sin extensión', async () => {
    await open({ images: [{ src: 'blob:https://x/1', alt: 'ok', mimeType: 'IMAGE/PNG' }] })
    expect(shown()).toBe('blob:https://x/1')
  })

  it('sin imágenes válidas lo dice y no ofrece navegación', async () => {
    const view = await open({ images: [{ src: '/a.pdf', alt: 'no' }] })
    expect(node('.lightbox-empty')!.textContent).toBe('Sin imágenes')
    expect(node('img')).toBeNull()
    expect(node('.lightbox-foot')).toBeNull()
    await press('ArrowRight')
    expect(view.emitted('update:index')).toBeUndefined()
  })

  it('vuelve a avisar solo cuando cambian las fuentes o se reabre', async () => {
    const view = await open({ images: [{ src: '/a.pdf', alt: 'no' }] })
    await view.setProps({ images: [{ src: '/a.pdf', alt: 'no' }] })
    expect(view.emitted('invalid-source')).toHaveLength(1)
    await view.setProps({ images: [images[0], { src: '/b.pdf', alt: 'no' }] })
    expect(view.emitted('invalid-source')).toEqual([[0], [1]])
    await view.setProps({ modelValue: false })
    await view.setProps({ modelValue: true })
    expect(view.emitted('invalid-source')).toHaveLength(3)
  })

  it('advierte la imagen sin alt y la trata como decorativa', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    await open({ images: [{ src: '/a.png' }] })
    expect(warn).toHaveBeenCalledExactlyOnceWith('NebulaLightbox: la imagen 0 no declara alt.')
    expect(node('img')!.getAttribute('alt')).toBe('')
  })

  it.each([
    ['el botón de cerrar', async () => node('.lightbox-close')!.click()],
    ['el velo', async () => node('.lightbox-scrim')!.click()],
    ['Escape', async () => escape()],
  ])('pide cerrarse con %s', async (_how, act) => {
    const view = await open()
    await act()
    expect(view.emitted('update:modelValue')).toEqual([[false]])
  })

  it('queda sobre su velo, con el foco dentro, y lo devuelve', async () => {
    const opener = document.body.appendChild(document.createElement('button'))
    opener.focus()
    const view = await open({ modelValue: false })
    await view.setProps({ modelValue: true })
    await flushPromises()
    expect(levelOf(node('.lightbox-layer')!)).toBeGreaterThan(levelOf(node('.lightbox-scrim')!))
    expect(node('.lightbox')!.contains(document.activeElement)).toBe(true)
    await view.setProps({ modelValue: false })
    await flushPromises()
    expect(document.activeElement).toBe(opener)
  })

  it('usa el icono registrado por la aplicación', async () => {
    const original = icons.close
    registerIcons({ close: X })
    await open()
    expect(node('.lightbox-close svg')).not.toBeNull()
    registerIcons({ close: original })
  })

  it('al reabrir con el mismo index vuelve a esa imagen aunque se haya navegado', async () => {
    const view = await open({ index: 0 })
    button('next').click()
    await flushPromises()
    expect(count()).toBe('2 / 3')
    await view.setProps({ modelValue: false })
    await view.setProps({ modelValue: true })
    await flushPromises()
    expect(count()).toBe('1 / 3')
  })

  it('un index que no es número abre en la primera, no en la última', async () => {
    await open({ index: Number.NaN })
    expect(count()).toBe('1 / 3')
  })

  it('al recortar las imágenes avisa del índice que queda a la vista', async () => {
    const view = await open({ index: 2 })
    expect(count()).toBe('3 / 3')
    await view.setProps({ images: images.slice(0, 2) })
    await flushPromises()
    expect(count()).toBe('2 / 2')
    expect(view.emitted('update:index')).toEqual([[1]])
  })
})
