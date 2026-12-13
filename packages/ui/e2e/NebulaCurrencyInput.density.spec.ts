import { densitySuite, densityShrinksSuite } from './suites'
import { VARIANTS } from './variants'

const spec = { storyId: 'nebulacurrencyinput', variants: [...VARIANTS.NebulaCurrencyInput] }

densitySuite(spec, [
  { selector: '.ci-input', count: 1 },
  { selector: '.ci-field', count: 1 },
])
densityShrinksSuite(spec, 'reposo', '.ci')
