import { afterEach, describe, expect, it } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import * as lib from '../src/index'

enableAutoUnmount(afterEach)

const options = [{ value: 'a', label: 'A' }]
const series = [{ name: 'S', data: [1, 2, 3] }]

const casos: Record<string, Record<string, unknown>> = {
  NebulaButton: { label: 'x' },
  NebulaIcon: { name: 'check' },
  NebulaLoader: {},
  NebulaBadge: {},
  NebulaAvatar: { name: 'Ana Ruiz' },
  NebulaAvatarStack: { people: [{ name: 'Ana Ruiz' }] },
  NebulaProgress: { value: 40 },
  NebulaSkeleton: {},
  NebulaCard: {},
  NebulaField: { modelValue: '' },
  NebulaSelect: { options, modelValue: 'a' },
  NebulaDatePicker: { modelValue: '2026-12-01' },
  NebulaObjectPicker: { modelValue: [], items: [], title: 'Elegir' },
  NebulaSwitch: { modelValue: true, label: 'x' },
  NebulaCheckbox: { modelValue: true, label: 'x' },
  NebulaSegmented: { modelValue: 'a', options, label: 'x' },
  NebulaFloatingBar: { show: true },
  NebulaGlassMenu: {},
  NebulaToastHost: {},
  NebulaTooltipHost: {},
  NebulaAreaChart: { labels: ['a', 'b', 'c'], series },
  NebulaBarChart: { labels: ['a'], a: [1], aName: 'A' },
  NebulaDonutChart: { items: [{ label: 'x', value: 1, color: 'var(--primary)' }] },
  NebulaSparkline: { data: [1, 2, 3] },
}

describe('renombrado al prefijo Nebula', () => {
  it.each(Object.keys(casos))('%s se exporta y se monta', (name) => {
    const component = (lib as Record<string, unknown>)[name]
    expect(component).toBeDefined()
    expect(() => mount(component as never, { props: casos[name], attachTo: document.body })).not.toThrow()
  })

  it.each(['NButton', 'NIcon', 'FloatingBar', 'GlassMenu', 'ToastHost', 'BarChart', 'Sparkline', 'NModal'])('%s ya no se exporta', (name) => {
    expect(name in lib).toBe(false)
  })
})
