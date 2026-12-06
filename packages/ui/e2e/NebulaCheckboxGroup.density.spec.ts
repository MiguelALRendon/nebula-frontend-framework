import { densitySuite, densityShrinksSuite } from './suites'

const spec = { storyId: 'nebulacheckboxgroup', variants: ['reposo', 'parcial', 'completo', 'hover', 'presionado', 'foco', 'opcion-deshabilitada', 'deshabilitado'] }

densitySuite(spec, [{ selector: '[role=checkbox]', count: 4 }, { selector: '.cg-row', count: 4 }])
densityShrinksSuite(spec, 'reposo', '.cg')
