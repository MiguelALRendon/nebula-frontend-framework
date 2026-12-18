import { chartMarkContrastSuite } from './chartSuites'
import { axeSuite } from './suites'
import { VARIANTS } from './variants'

const spec = { storyId: 'nebulabulletchart', variants: VARIANTS.NebulaBulletChart }

axeSuite(spec)
chartMarkContrastSuite(spec, 'rangos', '.band', 'backgroundColor', 3)
