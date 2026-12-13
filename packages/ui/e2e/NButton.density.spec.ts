import { densityShrinksSuite, densitySuite } from './suites'
import { VARIANTS } from './variants'

const spec = { storyId: 'nbutton', variants: [...VARIANTS.NButton] }

densitySuite(spec, [{ selector: '.btn', count: 10 }])
densityShrinksSuite(spec, 'reposo', '.btn')
