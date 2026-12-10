import { densityShrinksSuite, densitySuite } from './suites'

const spec = { storyId: 'nbutton', variants: ['reposo', 'hover', 'presionado', 'foco', 'deshabilitado', 'cargando'] }

densitySuite(spec, [{ selector: '.btn', count: 10 }])
densityShrinksSuite(spec, 'reposo', '.btn')
