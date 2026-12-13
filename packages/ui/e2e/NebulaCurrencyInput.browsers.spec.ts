import { browsersSuite } from './suites'
import { VARIANTS } from './variants'

browsersSuite({ storyId: 'nebulacurrencyinput', variants: [...VARIANTS.NebulaCurrencyInput] }, '.ci')
