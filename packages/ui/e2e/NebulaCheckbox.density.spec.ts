import { densitySuite, densityShrinksSuite } from './suites'
import { VARIANTS } from './variants'

const spec = { storyId: 'nebulacheckbox', variants: [...VARIANTS.NebulaCheckbox] }

densitySuite(spec, [{ selector: '.cb', count: 1 }])
densityShrinksSuite(spec, 'reposo', '.cb')
