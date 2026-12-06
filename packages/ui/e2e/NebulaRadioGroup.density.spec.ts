import { densitySuite, densityShrinksSuite } from './suites'

const spec = { storyId: 'nebularadiogroup', variants: ['reposo', 'seleccionado', 'horizontal', 'hover', 'presionado', 'foco', 'opcion-deshabilitada', 'deshabilitado'] }

densitySuite(spec, [{ selector: '[role=radio]', count: 3 }, { selector: '.nr', count: 3 }])
densityShrinksSuite(spec, 'reposo', '.ng')
