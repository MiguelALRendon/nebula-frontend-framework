import { chartDensitySuite } from './chartSuites'
import { VARIANTS } from './variants'

const spec = { storyId: 'nebulascatterchart', variants: VARIANTS.NebulaScatterChart }

chartDensitySuite(spec, 'doce-puntos', '[role="button"]', 12)
