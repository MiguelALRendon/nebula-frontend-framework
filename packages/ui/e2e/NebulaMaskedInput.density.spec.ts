import { densitySuite, densityShrinksSuite } from './suites'
import { VARIANTS } from './variants'

const spec = { storyId: 'nebulamaskedinput', variants: [...VARIANTS.NebulaMaskedInput] }

densitySuite(spec, [
  { selector: '.mi-input', count: 1 },
  { selector: '.mi-field', count: 1 },
])
densityShrinksSuite(spec, 'vacio', '.mi')
