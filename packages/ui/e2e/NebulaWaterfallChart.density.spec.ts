import { chartDensitySuite } from './chartSuites'
import { VARIANTS } from './variants'

const spec = { storyId: 'nebulawaterfallchart', variants: VARIANTS.NebulaWaterfallChart }

chartDensitySuite(spec, 'flujo', '[role="button"]', 5)
