import { densitySuite, densityShrinksSuite } from './suites'
import { VARIANTS } from './variants'

const spec = { storyId: 'nebuladatepicker', variants: [...VARIANTS.NebulaDatePicker] }

densitySuite(spec, [{ selector: 'button.control', count: 1 }])
densityShrinksSuite(spec, 'cerrado', 'button.control')
