import { densitySuite, densityShrinksSuite } from './suites'
import { VARIANTS } from './variants'

const spec = { storyId: 'nebulaprogress', variants: [...VARIANTS.NebulaProgress] }

densityShrinksSuite(spec, 'reposo', '[role=progressbar]')
