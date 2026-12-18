import assert from 'node:assert/strict'
import { After, Given, Then, When } from '@cucumber/cucumber'
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import NebulaDocumentViewer from '../../packages/ui/src/components/NebulaDocumentViewer.vue'
import NebulaPrintView from '../../packages/ui/src/components/NebulaPrintView.vue'
import { configurePdfViewer, type PdfLibrary, type PdfPage } from '../../packages/ui/src/utils/pdfViewerConfig'

interface DocumentWorld {
  viewer: VueWrapper
  print: VueWrapper
  printCalls: number
  themeAtPrint: string | null
}

const root = document.documentElement
const originalPrint = window.print

After({ tags: '@documento-us065' }, function (this: DocumentWorld) {
  this.viewer?.unmount()
  this.print?.unmount()
  configurePdfViewer()
  Object.defineProperty(window, 'print', { value: originalPrint, configurable: true, writable: true })
  root.removeAttribute('data-nebula-printing')
  root.removeAttribute('data-theme')
  document.body.innerHTML = ''
})

const page = (): PdfPage => ({
  getViewport: () => ({ width: 100, height: 100 }),
  render: () => ({ promise: Promise.resolve(), cancel: () => undefined }),
  getTextContent: () => Promise.resolve({ items: [] }),
})

function library(pages: number, failure?: Error): PdfLibrary {
  return {
    GlobalWorkerOptions: { workerSrc: '' },
    getDocument: () => ({
      promise: failure ? Promise.reject(failure) : Promise.resolve({ numPages: pages, getPage: () => Promise.resolve(page()) }),
      destroy: () => Promise.resolve(),
    }),
  }
}

async function openViewer(world: DocumentWorld, source: PdfLibrary, pageNumber = 1) {
  configurePdfViewer({ load: () => Promise.resolve(source) })
  world.viewer = mount(NebulaDocumentViewer, { props: { src: 'documento.pdf', page: pageNumber }, attachTo: document.body })
  await flushPromises()
}

function stubPrint(world: DocumentWorld, behavior: () => void) {
  world.printCalls = 0
  Object.defineProperty(window, 'print', {
    value: () => {
      world.printCalls += 1
      world.themeAtPrint = root.getAttribute('data-theme')
      behavior()
    },
    configurable: true,
    writable: true,
  })
  world.print = mount(NebulaPrintView, { slots: { default: 'contenido' }, attachTo: document.body })
}

Given('un visor cuyo documento no se puede abrir', async function (this: DocumentWorld) {
  await openViewer(this, library(0, Object.assign(new Error('Invalid PDF structure.'), { name: 'InvalidPDFException' })))
})

Given('un visor con un documento de {int} páginas', async function (this: DocumentWorld, pages: number) {
  await openViewer(this, library(pages))
})

Given('un visor con un documento de {int} páginas abierto en la página {int}', async function (this: DocumentWorld, pages: number, pageNumber: number) {
  await openViewer(this, library(pages), pageNumber)
})

Given('una vista de impresión cuyo navegador rechaza imprimir', function (this: DocumentWorld) {
  stubPrint(this, () => {
    throw new Error('bloqueado')
  })
})

Given('una vista de impresión con navegador que imprime', function (this: DocumentWorld) {
  stubPrint(this, () => undefined)
})

When('se pulsa imprimir', async function (this: DocumentWorld) {
  await this.print.get('button').trigger('click')
  await flushPromises()
})

When('se avanza hasta la última página', async function (this: DocumentWorld) {
  const next = this.viewer.get('button[aria-label="Página siguiente"]')
  await next.trigger('click')
  await flushPromises()
  await next.trigger('click')
  await flushPromises()
})

Then('el visor muestra el aviso de error y ninguna barra de páginas', function (this: DocumentWorld) {
  assert.equal(this.viewer.find('[role="alert"]').exists(), true)
  assert.equal(this.viewer.find('.toolbar').exists(), false)
})

Then('el visor muestra {string}', function (this: DocumentWorld, text: string) {
  assert.equal(this.viewer.get('.status').text(), text)
})

Then('el botón siguiente está deshabilitado', function (this: DocumentWorld) {
  assert.notEqual(this.viewer.get('button[aria-label="Página siguiente"]').attributes('disabled'), undefined)
})

Then('la página queda sin marcas de impresión y no se emitió after-print', function (this: DocumentWorld) {
  assert.equal(root.hasAttribute('data-nebula-printing'), false)
  assert.equal(root.hasAttribute('data-theme'), false)
  assert.equal(this.print.emitted('after-print'), undefined)
})

Then('el navegador recibió {int} orden de imprimir con el tema claro forzado', function (this: DocumentWorld, calls: number) {
  assert.equal(this.printCalls, calls)
  assert.equal(this.themeAtPrint, 'light')
})
