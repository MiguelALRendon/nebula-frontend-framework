import { chartDensitySuite } from './chartSuites'
import { VARIANTS } from './variants'

const spec = { storyId: 'nebulaheatmapchart', variants: VARIANTS.NebulaHeatmapChart }

chartDensitySuite(spec, 'matriz', '[role="button"]', 12)
