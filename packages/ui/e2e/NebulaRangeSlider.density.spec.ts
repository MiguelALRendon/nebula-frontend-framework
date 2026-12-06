import { densitySuite, densityShrinksSuite } from './suites'

const spec = { storyId: 'nebularangeslider', variants: ['reposo', 'hover', 'presionado', 'foco', 'deshabilitado', 'con-marcas', 'separacion-minima'] }

densitySuite(spec, [{ selector: '[role=slider]', count: 2 }])
densityShrinksSuite(spec, 'reposo', '.sl')
densitySuite({ storyId: spec.storyId, variants: ['con-marcas'] }, [{ selector: '.sl-mark', count: 5 }])
