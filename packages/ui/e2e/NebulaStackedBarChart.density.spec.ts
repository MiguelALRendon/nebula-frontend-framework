import { chartDensitySuite } from './chartSuites'
import { VARIANTS } from './variants'

const spec = { storyId: 'nebulastackedbarchart', variants: VARIANTS.NebulaStackedBarChart }

chartDensitySuite(spec, 'absoluto', '[role="button"]', 6)
