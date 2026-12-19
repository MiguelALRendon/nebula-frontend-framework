import { readdirSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it, vi } from 'vitest'

const factory = vi.hoisted(() => vi.fn(() => ({ default: class Gantt {} })))
vi.mock('frappe-gantt', factory)

describe('carga diferida de frappe-gantt', () => {
  it('importar el módulo del componente no toca la biblioteca', async () => {
    await import('../src/components/NebulaGanttChart.vue')
    expect(factory).not.toHaveBeenCalled()
  })

  it('load entrega el constructor y la biblioteca se evalúa una sola vez', async () => {
    const { ganttLoader } = await import('../src/utils/lazy/gantt')
    const first = await ganttLoader.load()
    const second = await ganttLoader.load()
    expect(first).toBe(second)
    expect(first.name).toBe('Gantt')
    expect(factory).toHaveBeenCalledTimes(1)
  })

  it('solo utils/lazy/gantt.ts referencia el paquete en src', () => {
    const root = resolve(__dirname, '../src')
    const offenders = readdirSync(root, { recursive: true, encoding: 'utf8' })
      .filter((file) => /\.(ts|vue)$/.test(file) && !file.endsWith('.d.ts'))
      .filter((file) => /['"]frappe-gantt['"]/.test(readFileSync(resolve(root, file), 'utf8')))
    expect(offenders).toEqual(['utils/lazy/gantt.ts'])
  })
})
