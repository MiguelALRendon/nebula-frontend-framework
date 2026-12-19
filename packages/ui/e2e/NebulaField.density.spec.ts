import { densitySuite, densityShrinksSuite } from './suites'
import { VARIANTS } from './variants'

const spec = { storyId: 'nebulafield', variants: [...VARIANTS.NebulaField] }

densityShrinksSuite(spec, 'reposo', '.control')
