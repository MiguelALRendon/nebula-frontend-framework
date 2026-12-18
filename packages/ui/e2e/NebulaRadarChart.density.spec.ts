import { chartDensitySuite } from './chartSuites'
import { VARIANTS } from './variants'

const spec = { storyId: 'nebularadarchart', variants: VARIANTS.NebulaRadarChart }

chartDensitySuite(spec, 'dos-series', '[role="button"]', 10)
