import { densitySuite, densityShrinksSuite } from './suites'

const spec = { storyId: 'nebulacurrencyinput', variants: ['reposo', 'hover', 'presionado', 'foco', 'vacio', 'negativo', 'error', 'deshabilitado', 'limite-alcanzado'] }

densitySuite(spec, [{ selector: '.ci-input', count: 1 }, { selector: '.ci-field', count: 1 }])
densityShrinksSuite(spec, 'reposo', '.ci')
