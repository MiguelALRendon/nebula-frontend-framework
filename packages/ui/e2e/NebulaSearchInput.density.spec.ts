import { densitySuite, densityShrinksSuite } from './suites'
import { VARIANTS } from './variants'

const spec = { storyId: 'nebulasearchinput', variants: [...VARIANTS.NebulaSearchInput] }

densitySuite(spec, [{ selector: '.si-input', count: 1 }])
densityShrinksSuite(spec, 'vacio', '.si')
densitySuite({ storyId: spec.storyId, variants: ['con-texto', 'presionado'] }, [{ selector: '.si-clear', count: 1 }])
