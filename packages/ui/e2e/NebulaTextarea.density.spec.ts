import { densitySuite, densityShrinksSuite } from './suites'
import { VARIANTS } from './variants'

const spec = { storyId: 'nebulatextarea', variants: [...VARIANTS.NebulaTextarea] }

densitySuite(spec, [{ selector: '.ta-input', count: 1 }])
densityShrinksSuite(spec, 'vacio', '.ta')
