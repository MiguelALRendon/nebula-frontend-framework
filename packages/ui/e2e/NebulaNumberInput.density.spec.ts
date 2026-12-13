import { densitySuite, densityShrinksSuite } from './suites'
import { VARIANTS } from './variants'

const spec = { storyId: 'nebulanumberinput', variants: [...VARIANTS.NebulaNumberInput] }

densitySuite(spec, [
  { selector: '.ni-input', count: 1 },
  { selector: '.ni-btn', count: 2 },
])
densityShrinksSuite(spec, 'reposo', '.ni')
