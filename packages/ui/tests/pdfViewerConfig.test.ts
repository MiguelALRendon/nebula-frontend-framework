import { afterEach, describe, expect, it, vi } from 'vitest'
import { configurePdfViewer, loadPdfLibrary, type PdfLibrary } from '../src/utils/pdfViewerConfig'

vi.mock('pdfjs-dist', () => ({ GlobalWorkerOptions: { workerSrc: '' }, getDocument: vi.fn(), marca: 'real' }))

afterEach(() => configurePdfViewer())

const library = (): PdfLibrary => ({ getDocument: vi.fn(), GlobalWorkerOptions: { workerSrc: '' } })

describe('configurePdfViewer', () => {
  it('sin configuración carga pdfjs-dist de forma diferida', async () => {
    const loaded = (await loadPdfLibrary()) as unknown as { marca: string }
    expect(loaded.marca).toBe('real')
  })

  it('load sustituye a la biblioteca', async () => {
    const own = library()
    configurePdfViewer({ load: () => Promise.resolve(own) })
    expect(await loadPdfLibrary()).toBe(own)
  })

  it('workerSrc se asigna a la biblioteca cargada', async () => {
    const own = library()
    configurePdfViewer({ load: () => Promise.resolve(own), workerSrc: '/pdf.worker.min.mjs' })
    await loadPdfLibrary()
    expect(own.GlobalWorkerOptions.workerSrc).toBe('/pdf.worker.min.mjs')
  })

  it('sin workerSrc o con uno vacío no toca el de la biblioteca', async () => {
    const own = library()
    own.GlobalWorkerOptions.workerSrc = 'previo'
    configurePdfViewer({ load: () => Promise.resolve(own) })
    await loadPdfLibrary()
    configurePdfViewer({ load: () => Promise.resolve(own), workerSrc: '' })
    await loadPdfLibrary()
    expect(own.GlobalWorkerOptions.workerSrc).toBe('previo')
  })

  it('cada llamada reemplaza la configuración anterior', async () => {
    const own = library()
    configurePdfViewer({ load: () => Promise.resolve(own) })
    configurePdfViewer()
    const loaded = (await loadPdfLibrary()) as unknown as { marca: string }
    expect(loaded.marca).toBe('real')
  })

  it('un fallo de load rechaza', async () => {
    configurePdfViewer({ load: () => Promise.reject(new Error('sin red')) })
    await expect(loadPdfLibrary()).rejects.toThrow('sin red')
  })
})
