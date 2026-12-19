import { browsersSuite } from './suites'
import { VARIANTS } from './variants'

const EXISTENTES = [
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
] as const

for (const name of EXISTENTES) browsersSuite({ storyId: name.toLowerCase(), variants: VARIANTS[name] }, ':scope *')
