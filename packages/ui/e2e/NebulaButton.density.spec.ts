import { densityShrinksSuite, densitySuite } from './suites'
import { VARIANTS } from './variants'

const spec = { storyId: 'nebulabutton', variants: [...VARIANTS.NebulaButton] }

densitySuite(spec, [{ selector: '.btn', count: 10 }])
densityShrinksSuite(spec, 'reposo', '.btn')
