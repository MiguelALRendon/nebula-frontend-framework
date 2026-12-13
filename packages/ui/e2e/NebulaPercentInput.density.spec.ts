import { densitySuite, densityShrinksSuite } from './suites'
import { VARIANTS } from './variants'

const spec = { storyId: 'nebulapercentinput', variants: [...VARIANTS.NebulaPercentInput] }

densitySuite(spec, [
  { selector: '.pi-input', count: 1 },
  { selector: '.pi-field', count: 1 },
])
densityShrinksSuite(spec, 'reposo', '.pi')
