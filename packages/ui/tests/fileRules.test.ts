import { describe, expect, it } from 'vitest'
import { acceptsFile, partitionFiles } from '../src/utils/fileRules'

const file = (name: string, size = 1, type = '') => {
  const value = new File([], name, { type })
  Object.defineProperty(value, 'size', { value: size })
  return value
}
const summary = (result: ReturnType<typeof partitionFiles>) => ({
  ok: result.accepted.map((item) => item.name),
  no: result.refused.map((item) => `${item.file.name}:${item.reason}`),
})

describe('acceptsFile', () => {
  it('sin reglas acepta todo', () => {
    expect(acceptsFile(file('a'))).toBe(true)
    expect(acceptsFile(file('a'), [])).toBe(true)
  })

  it('compara la extensión al final sin mayúsculas e ignora espacios de la regla', () => {
    expect(acceptsFile(file('A.PDF'), [' .pdf '])).toBe(true)
    expect(acceptsFile(file('a.pdf.exe'), ['.pdf'])).toBe(false)
  })

  it('compara el MIME exacto o por familia', () => {
    expect(acceptsFile(file('a', 1, 'image/PNG'), ['image/*'])).toBe(true)
    expect(acceptsFile(file('a', 1, 'imagen/png'), ['image/*'])).toBe(false)
    expect(acceptsFile(file('a', 1, 'application/pdf'), ['application/pdf'])).toBe(true)
    expect(acceptsFile(file('a', 1, 'application/pdfx'), ['application/pdf'])).toBe(false)
  })
})

describe('partitionFiles', () => {
  it('rechaza por tipo, luego por tamaño y luego por cupo', () => {
    const result = partitionFiles([file('a.png', 9), file('b.pdf', 9), file('c.pdf', 5), file('d.pdf', 5)], { accept: ['.pdf'], maxSize: 5, capacity: 1 })
    expect(summary(result)).toEqual({ ok: ['c.pdf'], no: ['a.png:type', 'b.pdf:size', 'd.pdf:count'] })
  })

  it('sin tamaño máximo no rechaza por tamaño y con cupo negativo rechaza todo', () => {
    expect(summary(partitionFiles([file('a', 1e12)], { capacity: Infinity }))).toEqual({ ok: ['a'], no: [] })
    expect(summary(partitionFiles([file('a')], { capacity: -1 }))).toEqual({ ok: [], no: ['a:count'] })
  })
})
