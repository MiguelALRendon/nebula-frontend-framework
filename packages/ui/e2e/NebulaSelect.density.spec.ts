import { densitySuite, densityShrinksSuite } from './suites'
import { VARIANTS } from './variants'

const spec = { storyId: 'nebulaselect', variants: [...VARIANTS.NebulaSelect] }

densitySuite(spec, [{ selector: 'button.control', count: 1 }])
densityShrinksSuite(spec, 'cerrado', 'button.control')
