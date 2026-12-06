import { densitySuite, densityShrinksSuite } from './suites'

const spec = { storyId: 'nebularadio', variants: ['reposo', 'seleccionado', 'hover', 'presionado', 'foco', 'deshabilitado', 'deshabilitado-seleccionado'] }

densitySuite(spec, [{ selector: '[role=radio]', count: 2 }, { selector: '.nr', count: 2 }])
densityShrinksSuite(spec, 'reposo', '.nr')
