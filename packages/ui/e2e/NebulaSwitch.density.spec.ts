import { densitySuite, densityShrinksSuite } from './suites'
import { VARIANTS } from './variants'

const spec = { storyId: 'nebulaswitch', variants: [...VARIANTS.NebulaSwitch] }

densitySuite(spec, [{ selector: '.sw', count: 1 }])
densityShrinksSuite(spec, 'apagado', '.sw')
