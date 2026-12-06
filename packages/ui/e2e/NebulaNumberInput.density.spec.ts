import { densitySuite, densityShrinksSuite } from './suites'

const spec = { storyId: 'nebulanumberinput', variants: ['reposo', 'hover', 'presionado', 'foco', 'vacio', 'error', 'deshabilitado', 'limite-alcanzado'] }

densitySuite(spec, [{ selector: '.ni-input', count: 1 }, { selector: '.ni-btn', count: 2 }])
densityShrinksSuite(spec, 'reposo', '.ni')
