import { chartDensitySuite } from './chartSuites'
import { VARIANTS } from './variants'

const spec = { storyId: 'nebulalinechart', variants: VARIANTS.NebulaLineChart }

chartDensitySuite(spec, 'doce-puntos', '[role="button"]', 12)
