import { densitySuite, densityShrinksSuite } from './suites'
import { VARIANTS } from './variants'

const spec = { storyId: 'nebulasegmented', variants: [...VARIANTS.NebulaSegmented] }

densitySuite(spec, [{ selector: '.seg button', count: 2 }])
densityShrinksSuite(spec, 'texto', '.seg button')
