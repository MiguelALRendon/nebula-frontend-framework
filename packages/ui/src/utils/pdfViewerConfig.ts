export interface PdfTextItem {
  str?: string
}

export interface PdfRenderTask {
  promise: Promise<unknown>
  cancel(): void
}

export interface PdfPage {
  getViewport(options: { scale: number }): { width: number; height: number }
  render(options: { canvas: HTMLCanvasElement; viewport: { width: number; height: number }; transform?: number[] }): PdfRenderTask
  getTextContent(): Promise<{ items: PdfTextItem[] }>
}

export interface PdfDocument {
  numPages: number
  getPage(pageNumber: number): Promise<PdfPage>
}

export interface PdfLoadingTask {
  promise: Promise<PdfDocument>
  destroy(): Promise<void> | void
}

export interface PdfLibrary {
  getDocument(source: { url: string } | { data: Uint8Array }): PdfLoadingTask
  GlobalWorkerOptions: { workerSrc: string }
}

export interface PdfViewerOptions {
  workerSrc?: string
  load?: () => Promise<PdfLibrary>
}

const defaultLoad = async (): Promise<PdfLibrary> => (await import('pdfjs-dist')) as unknown as PdfLibrary

let options: PdfViewerOptions = {}

export function configurePdfViewer(next: PdfViewerOptions = {}): void {
  options = { ...next }
}

export async function loadPdfLibrary(): Promise<PdfLibrary> {
  const library = await (options.load ?? defaultLoad)()
  if (typeof options.workerSrc === 'string' && options.workerSrc !== '') library.GlobalWorkerOptions.workerSrc = options.workerSrc
  return library
}
