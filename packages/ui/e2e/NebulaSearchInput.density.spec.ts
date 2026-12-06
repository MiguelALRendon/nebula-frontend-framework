import { densitySuite, densityShrinksSuite } from './suites'

const spec = { storyId: 'nebulasearchinput', variants: ['vacio', 'con-texto', 'hover', 'presionado', 'foco', 'deshabilitado'] }

densitySuite(spec, [{ selector: '.si-input', count: 1 }])
densityShrinksSuite(spec, 'vacio', '.si')
densitySuite({ storyId: spec.storyId, variants: ['con-texto', 'presionado'] }, [{ selector: '.si-clear', count: 1 }])
