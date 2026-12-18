import { chartDensitySuite } from './chartSuites'
import { VARIANTS } from './variants'

const spec = { storyId: 'nebulafunnelchart', variants: VARIANTS.NebulaFunnelChart }

chartDensitySuite(spec, 'conversion', 'button.stage', 4)
