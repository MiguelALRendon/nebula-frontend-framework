import { densityShrinksSuite, densitySuite } from './suites'

const spec = { storyId: 'nebulataginput', variants: ['vacio', 'hover', 'presionado', 'foco', 'con-etiquetas', 'maximo', 'error', 'deshabilitado'] }

densitySuite({ storyId: spec.storyId, variants: ['vacio'] }, [{ selector: '.tg-field', count: 1 }, { selector: '.tg-input', count: 1 }])
densitySuite({ storyId: spec.storyId, variants: ['con-etiquetas'] }, [{ selector: '.tag-chip-remove', count: 3 }])
densitySuite({ storyId: spec.storyId, variants: ['maximo'] }, [{ selector: '.tag-chip-remove', count: 5 }])
densityShrinksSuite(spec, 'vacio', '.tg-field')
