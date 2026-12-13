import { densityShrinksSuite, densitySuite } from './suites'
import { VARIANTS } from './variants'

const spec = { storyId: 'nebulataginput', variants: [...VARIANTS.NebulaTagInput] }

densitySuite({ storyId: spec.storyId, variants: ['vacio'] }, [
  { selector: '.tg-field', count: 1 },
  { selector: '.tg-input', count: 1 },
])
densitySuite({ storyId: spec.storyId, variants: ['con-etiquetas'] }, [{ selector: '.tag-chip-remove', count: 3 }])
densitySuite({ storyId: spec.storyId, variants: ['maximo'] }, [{ selector: '.tag-chip-remove', count: 5 }])
densityShrinksSuite(spec, 'vacio', '.tg-field')
