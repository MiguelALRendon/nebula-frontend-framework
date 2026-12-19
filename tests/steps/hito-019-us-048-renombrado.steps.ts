import assert from 'node:assert/strict'
import { Given, Then } from '@cucumber/cucumber'
import * as library from '../../packages/ui/src/index'

const RENOMBRADOS = [
  'NebulaButton',
  'NebulaIcon',
  'NebulaLoader',
  'NebulaBadge',
  'NebulaAvatar',
  'NebulaAvatarStack',
  'NebulaProgress',
  'NebulaSkeleton',
  'NebulaCard',
  'NebulaField',
  'NebulaSelect',
  'NebulaDatePicker',
  'NebulaObjectPicker',
  'NebulaSwitch',
  'NebulaCheckbox',
  'NebulaSegmented',
  'NebulaFloatingBar',
  'NebulaGlassMenu',
  'NebulaToastHost',
  'NebulaTooltipHost',
  'NebulaAreaChart',
  'NebulaBarChart',
  'NebulaDonutChart',
  'NebulaSparkline',
]

interface RenombradoWorld {
  exports?: Record<string, unknown>
}

Given('el índice público de la librería', function (this: RenombradoWorld) {
  this.exports = library as Record<string, unknown>
})

Then('el índice no exporta {string}', function (this: RenombradoWorld, name: string) {
  assert.ok(this.exports)
  assert.equal(name in this.exports, false)
})

Then('el índice exporta {string}', function (this: RenombradoWorld, name: string) {
  assert.ok(this.exports)
  assert.ok(this.exports[name])
})

Then('el índice exporta los 24 nombres con prefijo Nebula', function (this: RenombradoWorld) {
  assert.ok(this.exports)
  const exports = this.exports
  assert.equal(RENOMBRADOS.length, 24)
  for (const name of RENOMBRADOS) assert.ok(exports[name], name)
})
