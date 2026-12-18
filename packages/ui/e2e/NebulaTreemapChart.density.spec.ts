import { chartDensitySuite } from './chartSuites'
import { VARIANTS } from './variants'

const spec = { storyId: 'nebulatreemapchart', variants: VARIANTS.NebulaTreemapChart }

chartDensitySuite(spec, 'jerarquia', '[role="button"]', 4)
