import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount, type VueWrapper } from '@vue/test-utils'
import { nextTick } from 'vue'
import NebulaIcon from '../src/components/NebulaIcon.vue'
import NebulaProgress from '../src/components/NebulaProgress.vue'
import NebulaFileUpload, { type UploadFile } from '../src/components/NebulaFileUpload.vue'
import { icons } from '../src/icons'
import { createI18n } from '../src/utils/i18n'
import { formatNumber, registerRegion, setRegion } from '../src/utils/region'
import { resolveStatus } from '../src/utils/status'
import { echoI18n, provideI18n } from './support/echo-i18n'

let wrapper: VueWrapper | undefined
afterEach(() => {
  wrapper?.unmount()
  wrapper = undefined
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  setRegion('mx')
  document.body.innerHTML = ''
})

function upload(props: Record<string, unknown> = {}, global: Record<string, unknown> = {}) {
  wrapper = mount(NebulaFileUpload, { props: { files: [], ...props }, global, attachTo: document.body })
  return wrapper
}
const file = (name: string, size = 10, type = '') => {
  const value = new File([new Uint8Array(0)], name, { type })
  Object.defineProperty(value, 'size', { value: size })
  return value
}
const drop = async (w: VueWrapper, files: File[]) => {
  const data = new DataTransfer()
  files.forEach((item) => data.items.add(item))
  await w.find('.fu-zone').trigger('drop', { dataTransfer: data })
}
const choose = async (w: VueWrapper, files: File[]) => {
  const input = w.find('input[type=file]')
  Object.defineProperty(input.element, 'files', { value: files, configurable: true })
  await input.trigger('change')
}
const selected = (w: VueWrapper) => w.emitted('select')?.map((args) => (args[0] as File[]).map((item) => item.name))
const rejects = (w: VueWrapper) =>
  w.emitted('reject')?.map((args) => {
    const rejection = args[0] as { file: File; reason: string }
    return [rejection.file.name, rejection.reason]
  })
const LIST: UploadFile[] = [
  { id: 'q', name: 'cola.pdf', size: 1024, status: 'en-cola' },
  { id: 's', name: 'sube.pdf', size: 2048, status: 'subiendo', progress: 50 },
  { id: 'c', name: 'listo.pdf', size: 3072, status: 'completado' },
  { id: 'f', name: 'falla.pdf', size: 4096, status: 'fallido', error: 'Sin red' },
]

describe('NebulaFileUpload límites y rechazo', () => {
  it('un tipo no permitido se rechaza con type y no entra a select', async () => {
    const w = upload({ accept: ['.pdf'] })
    await drop(w, [file('foto.png', 10, 'image/png')])
    expect(rejects(w)).toEqual([['foto.png', 'type']])
    expect(selected(w)).toBeUndefined()
    expect(w.find('[role=alert]').text()).toContain('foto.png: tipo no permitido')
  })

  it('la extensión se compara sin mayúsculas y por el final del nombre', async () => {
    const w = upload({ accept: ['.PDF'] })
    await drop(w, [file('A.Pdf'), file('a.pdf.exe'), file('reporte.tar.pdf')])
    expect(selected(w)).toEqual([['A.Pdf', 'reporte.tar.pdf']])
    expect(rejects(w)).toEqual([['a.pdf.exe', 'type']])
  })

  it('el MIME exacto y el comodín tipo/* coinciden', async () => {
    const w = upload({ accept: ['image/*', 'application/pdf'] })
    await drop(w, [file('a.png', 1, 'image/png'), file('b.pdf', 1, 'application/pdf'), file('c.txt', 1, 'text/plain')])
    expect(selected(w)).toEqual([['a.png', 'b.pdf']])
    expect(rejects(w)).toEqual([['c.txt', 'type']])
  })

  it('exactamente maxSize pasa y un byte más se rechaza con size', async () => {
    const w = upload({ maxSize: 100 })
    await drop(w, [file('justo.bin', 100), file('grande.bin', 101)])
    expect(selected(w)).toEqual([['justo.bin']])
    expect(rejects(w)).toEqual([['grande.bin', 'size']])
  })

  it('un archivo de 0 bytes se acepta', async () => {
    const w = upload({ maxSize: 100 })
    await drop(w, [file('vacio.txt', 0)])
    expect(selected(w)).toEqual([['vacio.txt']])
  })

  it('maxFiles cuenta los ya listados más la selección', async () => {
    const w = upload({ maxFiles: 3, files: LIST.slice(0, 2) })
    await drop(w, [file('uno'), file('dos')])
    expect(selected(w)).toEqual([['uno']])
    expect(rejects(w)).toEqual([['dos', 'count']])
  })

  it('el orden de rechazo es tipo, tamaño y cantidad', async () => {
    const w = upload({ accept: ['.pdf'], maxSize: 5, maxFiles: 0 })
    await drop(w, [file('a.png', 50), file('b.pdf', 50), file('c.pdf', 1)])
    expect(rejects(w)).toEqual([
      ['a.png', 'type'],
      ['b.pdf', 'size'],
      ['c.pdf', 'count'],
    ])
  })

  it('una nueva selección reemplaza los avisos de rechazo anteriores', async () => {
    const w = upload({ accept: ['.pdf'] })
    await drop(w, [file('x.png')])
    await drop(w, [file('y.pdf')])
    expect(w.find('[role=alert]').exists()).toBe(false)
  })

  it('los límites se muestran siempre con tamaño regional y cifras tabulares', () => {
    const w = upload({ accept: ['.pdf', 'image/*'], maxSize: 1572864, maxFiles: 3 })
    expect(w.findAll('.fu-limit').map((part) => part.text())).toEqual(['Tipos permitidos: .pdf, image/*', 'Tamaño máximo: 1.5 MB', 'Hasta 3 archivos'])
    expect(w.findAll('.fu-limit').every((part) => part.classes().includes('n-num'))).toBe(true)
  })

  it('sin accept dice cualquier tipo y sin tamaño ni cantidad no los menciona', () => {
    expect(
      upload()
        .findAll('.fu-limit')
        .map((part) => part.text()),
    ).toEqual(['Cualquier tipo de archivo'])
  })
})

describe('NebulaFileUpload funciones por defecto', () => {
  it('por defecto hay zona de arrastre, lista, progreso y selección múltiple', async () => {
    const w = upload({ files: LIST })
    expect(w.find('.fu-zone').exists()).toBe(true)
    expect(w.find('.fu-list').exists()).toBe(true)
    expect(w.find('[role=progressbar]').exists()).toBe(true)
    expect(w.find('input[type=file]').attributes('multiple')).toBeDefined()
    await drop(w, [file('a'), file('b')])
    expect(selected(w)).toEqual([['a', 'b']])
  })

  it('sin dragDrop no hay zona y queda el botón de elegir', () => {
    const w = upload({ dragDrop: false })
    expect(w.find('.fu-zone').exists()).toBe(false)
    expect(w.find('.fu-choose-solo').text()).toContain('Elegir archivos')
  })

  it('sin showList no hay lista', () => {
    expect(upload({ files: LIST, showList: false }).find('.fu-list').exists()).toBe(false)
  })

  it('sin showProgress no hay barra', () => {
    expect(upload({ files: LIST, showProgress: false }).find('[role=progressbar]').exists()).toBe(false)
  })

  it('sin multiple el segundo archivo se rechaza con count', async () => {
    const w = upload({ multiple: false })
    expect(w.find('input[type=file]').attributes('multiple')).toBeUndefined()
    await drop(w, [file('a'), file('b')])
    expect(selected(w)).toEqual([['a']])
    expect(rejects(w)).toEqual([['b', 'count']])
  })
})

describe('NebulaFileUpload selección y arrastre', () => {
  it('el cambio del selector pasa por la misma validación y limpia el input', async () => {
    const w = upload({ accept: ['.pdf'] })
    await choose(w, [file('a.pdf'), file('b.png')])
    expect(selected(w)).toEqual([['a.pdf']])
    expect(rejects(w)).toEqual([['b.png', 'type']])
    expect((w.find('input[type=file]').element as HTMLInputElement).value).toBe('')
  })

  it('una selección vacía no emite nada', async () => {
    const w = upload()
    await choose(w, [])
    expect(w.emitted('select')).toBeUndefined()
  })

  it('el botón abre el selector y deshabilitado no', async () => {
    const w = upload()
    const click = vi.spyOn(w.find('input[type=file]').element as HTMLInputElement, 'click')
    await w.find('.fu-choose').trigger('click')
    expect(click).toHaveBeenCalledTimes(1)
    wrapper!.unmount()
    const off = upload({ disabled: true })
    const blocked = vi.spyOn(off.find('input[type=file]').element as HTMLInputElement, 'click')
    ;(off.vm as unknown as { $: { setupState: { pickFiles: () => void } } }).$.setupState.pickFiles()
    expect(blocked).not.toHaveBeenCalled()
  })

  it('arrastrar encima resalta la zona con texto distinto y salir lo quita', async () => {
    const w = upload()
    const event = new Event('dragover', { bubbles: true, cancelable: true })
    w.find('.fu-zone').element.dispatchEvent(event)
    await nextTick()
    expect(event.defaultPrevented).toBe(true)
    expect(w.find('.fu-zone').classes()).toContain('is-over')
    expect(w.find('.fu-drop').text()).toBe('Suelta los archivos para agregarlos')
    await w.find('.fu-zone').trigger('dragleave', { relatedTarget: null })
    expect(w.find('.fu-zone').classes()).not.toContain('is-over')
    expect(w.find('.fu-drop').text()).toBe('Arrastra archivos aquí')
  })

  it('salir hacia un hijo de la zona no quita el resalte', async () => {
    const w = upload()
    await w.find('.fu-zone').trigger('dragenter')
    await w.find('.fu-zone').trigger('dragleave', { relatedTarget: w.find('.fu-choose').element })
    expect(w.find('.fu-zone').classes()).toContain('is-over')
  })

  it('soltar quita el resalte', async () => {
    const w = upload()
    await w.find('.fu-zone').trigger('dragenter')
    await drop(w, [file('a')])
    expect(w.find('.fu-zone').classes()).not.toContain('is-over')
  })

  it('deshabilitado no resalta ni acepta lo soltado', async () => {
    const w = upload({ disabled: true })
    await w.find('.fu-zone').trigger('dragover')
    expect(w.find('.fu-zone').classes()).not.toContain('is-over')
    await drop(w, [file('a')])
    expect(w.emitted('select')).toBeUndefined()
  })

  it('soltar sin archivos no emite', async () => {
    const w = upload()
    await w.find('.fu-zone').trigger('drop')
    expect(w.emitted('select')).toBeUndefined()
  })
})

describe('NebulaFileUpload lista, progreso y estados', () => {
  it.each(LIST.map((item) => [item.status, item] as const))('%s usa tono, icono y texto del catálogo', (status, item) => {
    const w = upload({ files: [item] })
    const definition = resolveStatus(status)
    expect(w.find('.fu-row').classes()).toContain(`is-${definition.tone}`)
    expect(w.find('.fu-status').findComponent(NebulaIcon).props('name')).toBe(definition.icon)
    expect(w.find('.fu-status').text()).toBe(createI18n().t(definition.labelKey))
  })

  it.each([
    [0, '0'],
    [50, '50'],
    [100, '100'],
    [140, '100'],
    [-5, '0'],
  ])('subiendo con progreso %s marca aria-valuenow %s', (progress, now) => {
    const w = upload({ files: [{ id: 's', name: 's', size: 1, status: 'subiendo', progress }] })
    const bar = w.find('[role=progressbar]')
    expect(bar.attributes('aria-valuenow')).toBe(now)
    expect(bar.attributes('aria-label')).toBe('Progreso de s')
    expect(w.find('.fu-percent').text()).toBe(formatNumber(Number(now) / 100, { style: 'percent', maximumFractionDigits: 0 }))
    expect(w.find('.fu-percent').classes()).toContain('n-num')
  })

  it('subiendo sin progreso marca cero', () => {
    expect(
      upload({ files: [{ id: 's', name: 's', size: 1, status: 'subiendo' }] })
        .find('[role=progressbar]')
        .attributes('aria-valuenow'),
    ).toBe('0')
  })

  it('cada botón emite su evento con el id y solo aparece en su estado', async () => {
    const w = upload({ files: LIST })
    const rows = w.findAll('.fu-row')
    expect(rows.map((row) => row.findAll('.fu-action').length)).toEqual([2, 2, 1, 2])
    await rows[0].find('[aria-label="Cancelar cola.pdf"]').trigger('click')
    await rows[1].find('[aria-label="Cancelar sube.pdf"]').trigger('click')
    await rows[3].find('[aria-label="Reintentar falla.pdf"]').trigger('click')
    await rows[2].find('[aria-label="Quitar listo.pdf"]').trigger('click')
    expect(w.emitted('cancel')).toEqual([['q'], ['s']])
    expect(w.emitted('retry')).toEqual([['f']])
    expect(w.emitted('remove')).toEqual([['c']])
  })

  it('el error de un archivo fallido se muestra y en otro estado no', () => {
    const w = upload({ files: [LIST[3], { ...LIST[2], error: 'no' }] })
    expect(w.findAll('.fu-error').map((item) => item.text())).toEqual(['Sin red'])
  })

  it('la lista se anuncia con aria-live y tiene nombre', () => {
    const list = upload({ files: LIST }).find('.fu-list')
    expect(list.attributes('aria-live')).toBe('polite')
    expect(list.attributes('aria-label')).toBe('Archivos')
  })

  it('el componente no cambia los estados que fija la aplicación', async () => {
    const w = upload({ files: LIST })
    await drop(w, [file('nuevo')])
    expect(w.findAll('.fu-row')).toHaveLength(4)
  })
})

describe('NebulaFileUpload formato regional del tamaño', () => {
  it.each([
    [512, 'byte', 512],
    [1536, 'kilobyte', 1.5],
    [1572864, 'megabyte', 1.5],
    [2469606195, 'gigabyte', 2.3],
  ])('%s bytes se escriben en %s', (bytes, unit, value) => {
    const w = upload({ files: [{ id: 'x', name: 'x', size: bytes, status: 'completado' }] })
    expect(w.find('.fu-size').text()).toBe(formatNumber(value, { style: 'unit', unit, maximumFractionDigits: 1 }))
    expect(w.find('.fu-size').classes()).toContain('n-num')
  })

  it('1572864 bytes es «1.5 MB» en mx, us y ca y «1,5 MB» en es', async () => {
    const w = upload({ files: [{ id: 'x', name: 'x', size: 1572864, status: 'completado' }] })
    for (const region of ['mx', 'us', 'ca']) {
      setRegion(region)
      await nextTick()
      expect(w.find('.fu-size').text()).toBe('1.5 MB')
    }
    registerRegion({ id: 'es', locale: 'es-ES', currency: 'EUR', firstDayOfWeek: 1 })
    setRegion('es')
    await nextTick()
    expect(w.find('.fu-size').text()).toBe('1,5 MB')
  })

  it('un tamaño negativo se trata como cero', () => {
    const w = upload({ files: [{ id: 'x', name: 'x', size: -5, status: 'completado' }] })
    expect(w.find('.fu-size').text()).toBe(formatNumber(0, { style: 'unit', unit: 'byte', maximumFractionDigits: 1 }))
  })
})

describe('NebulaFileUpload solo estados y eventos', () => {
  it('seleccionar, rechazar y quitar no usan red ni almacenamiento', async () => {
    const fetchSpy = vi.fn()
    const xhr = vi.fn()
    vi.stubGlobal('fetch', fetchSpy)
    vi.stubGlobal('XMLHttpRequest', xhr)
    const setItem = vi.spyOn(Storage.prototype, 'setItem')
    const w = upload({ files: LIST, accept: ['.pdf'] })
    await drop(w, [file('a.pdf'), file('b.png')])
    await w.findAll('.fu-action')[0].trigger('click')
    expect(fetchSpy).not.toHaveBeenCalled()
    expect(xhr).not.toHaveBeenCalled()
    expect(setItem).not.toHaveBeenCalled()
    const source = readFileSync(resolve(import.meta.dirname, '../src/components/NebulaFileUpload.vue'), 'utf8')
    expect(source).not.toMatch(/fetch|XMLHttpRequest|readAsDataURL|localStorage|sessionStorage|indexedDB|lucide/)
  })
})

describe('NebulaFileUpload textos e iconos', () => {
  it('los textos propios salen del diccionario', async () => {
    const w = upload({ files: [LIST[1]], maxSize: 1024, maxFiles: 2 }, { provide: provideI18n(echoI18n) })
    expect(w.find('.fu-drop').text()).toBe('⟦nebula.fileUpload.drop⟧')
    expect(w.find('.fu-choose').text()).toBe('⟦nebula.fileUpload.choose⟧')
    expect(w.find('.fu-zone').attributes('aria-label')).toBe('⟦nebula.fileUpload.zone⟧')
    expect(w.findAll('.fu-limit')[0].text()).toBe('⟦nebula.fileUpload.anyType⟧')
    expect(w.findAll('.fu-limit')[2].text()).toBe('⟦nebula.fileUpload.maxFiles {"n":2}⟧')
    expect(w.find('.fu-list').attributes('aria-label')).toBe('⟦nebula.fileUpload.list⟧')
    await w.setProps({ maxFiles: 0 })
    await drop(w, [file('z')])
    expect(w.find('[role=alert]').text()).toContain('⟦nebula.fileUpload.reject.count {"name":"z"}⟧')
  })

  it('en inglés se traducen zona, límites, motivos y botones', async () => {
    const w = upload({ files: [LIST[3]], accept: ['.pdf'], maxSize: 1 }, { provide: provideI18n(createI18n({ locale: 'en' })) })
    expect(w.find('.fu-drop').text()).toBe('Drag files here')
    expect(w.findAll('.fu-limit')[0].text()).toBe('Allowed types: .pdf')
    expect(w.findAll('.fu-limit')[1].text()).toContain('Maximum size:')
    expect(w.find('[aria-label="Retry falla.pdf"]').exists()).toBe(true)
    expect(w.find('[aria-label="Remove falla.pdf"]').exists()).toBe(true)
    await drop(w, [file('a.png'), file('b.pdf', 9)])
    expect(w.find('[role=alert]').text()).toContain('a.png: type not allowed')
    expect(w.find('[role=alert]').text()).toContain('b.pdf: exceeds the maximum size')
  })

  it('usa upload, file, trash, close, refresh y warning del registro, que incluye upload y file', async () => {
    const w = upload({ files: LIST, accept: ['.pdf'] })
    await drop(w, [file('a.png')])
    const names = w.findAllComponents(NebulaIcon).map((icon) => icon.props('name'))
    expect(names).toEqual(expect.arrayContaining(['upload', 'file', 'trash', 'close', 'refresh', 'warning']))
    expect(icons.upload).toBeDefined()
    expect(icons.file).toBeDefined()
  })

  it('con la etiqueta de la aplicación la muestra', () => {
    expect(upload({ label: 'Documentos' }).find('.fu-label').text()).toBe('Documentos')
    wrapper!.unmount()
    expect(upload().find('.fu-label').exists()).toBe(false)
  })
})

describe('NebulaFileUpload camino feliz', () => {
  it('soltar un PDF permitido emite select con ese archivo', async () => {
    const w = upload({ accept: ['.pdf'], maxSize: 2048 })
    await drop(w, [file('contrato.pdf', 1024)])
    expect(selected(w)).toEqual([['contrato.pdf']])
    expect(w.emitted('reject')).toBeUndefined()
  })
})

describe('NebulaFileUpload regresiones de la segunda auditoría', () => {
  const reactiveUpload = () => {
    const w = upload({ files: LIST, onRemove: (id: string) => w.setProps({ files: (w.props('files') as UploadFile[]).filter((item) => item.id !== id) }) })
    return w
  }

  it('H6: quitar con teclado lleva el foco al quitar de la fila que ocupa su lugar', async () => {
    const w = reactiveUpload()
    const button = w.find('[aria-label="Quitar sube.pdf"]')
    ;(button.element as HTMLElement).focus()
    await button.trigger('click')
    await nextTick()
    expect(document.activeElement).toBe(w.find('[aria-label="Quitar listo.pdf"]').element)
  })

  it('H6: quitar la última fila lleva el foco a la anterior y quitar la única, al botón de elegir', async () => {
    const w = reactiveUpload()
    ;(w.find('[aria-label="Quitar falla.pdf"]').element as HTMLElement).focus()
    await w.find('[aria-label="Quitar falla.pdf"]').trigger('click')
    await nextTick()
    expect(document.activeElement).toBe(w.find('[aria-label="Quitar listo.pdf"]').element)
    for (const name of ['listo.pdf', 'sube.pdf', 'cola.pdf']) {
      await w.find(`[aria-label="Quitar ${name}"]`).trigger('click')
      await nextTick()
    }
    expect(document.activeElement).toBe(w.find('.fu-choose').element)
  })

  it('H6: cancelar también recoloca el foco y no lo roba si ya está en otro sitio', async () => {
    const outside = document.createElement('button')
    document.body.appendChild(outside)
    const w = upload({ files: LIST })
    await w.find('[aria-label="Cancelar cola.pdf"]').trigger('click')
    outside.focus()
    await w.setProps({ files: LIST.slice(1) })
    expect(document.activeElement).toBe(outside)
  })

  it('H7: progreso y tamaño no numéricos se muestran como cero', () => {
    const w = upload({ files: [{ id: 'n', name: 'n', size: Number.NaN, status: 'subiendo', progress: Number.NaN }] })
    expect(w.find('.fu-size').text()).toBe(formatNumber(0, { style: 'unit', unit: 'byte', maximumFractionDigits: 1 }))
    expect(w.find('[role=progressbar]').attributes('aria-valuenow')).toBe('0')
    expect(w.text()).not.toContain('NaN')
  })

  it('H5: nombres rechazados y errores largos pueden partirse', () => {
    const source = readFileSync(resolve(import.meta.dirname, '../src/components/NebulaFileUpload.vue'), 'utf8')
    expect(source).toMatch(/\.fu-reasons \{[^}]*overflow-wrap: anywhere/)
    expect(source).toMatch(/\.fu-error \{[^}]*overflow-wrap: anywhere/)
  })

  it('el progreso usa NebulaProgress', () => {
    expect(
      upload({ files: [LIST[1]] })
        .findComponent(NebulaProgress)
        .props('value'),
    ).toBe(50)
  })
})

describe('NebulaFileUpload un solo archivo', () => {
  it('con multiple en falso y un archivo ya listado, otra selección se rechaza con count', async () => {
    const w = upload({ multiple: false, files: [LIST[2]] })
    await drop(w, [file('otro.pdf')])
    expect(selected(w)).toBeUndefined()
    expect(rejects(w)).toEqual([['otro.pdf', 'count']])
  })

  it('al quedar la lista vacía vuelve a aceptar uno', async () => {
    const w = upload({ multiple: false, files: [LIST[2]] })
    await w.setProps({ files: [] })
    await drop(w, [file('otro.pdf')])
    expect(selected(w)).toEqual([['otro.pdf']])
  })

  it('con maxFiles en cero no acepta ninguno', async () => {
    const w = upload({ multiple: false, maxFiles: 0 })
    await drop(w, [file('a')])
    expect(selected(w)).toBeUndefined()
  })
})
