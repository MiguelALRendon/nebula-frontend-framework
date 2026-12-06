import { densitySuite, densityShrinksSuite } from './suites'

const spec = { storyId: 'nebulapercentinput', variants: ['reposo', 'hover', 'presionado', 'foco', 'vacio', 'error', 'deshabilitado', 'limite-alcanzado'] }

densitySuite(spec, [{ selector: '.pi-input', count: 1 }, { selector: '.pi-field', count: 1 }])
densityShrinksSuite(spec, 'reposo', '.pi')
