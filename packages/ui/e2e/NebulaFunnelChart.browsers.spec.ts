import { chartBrowsersSuite, chartNarrowSuite } from './chartSuites'
import { VARIANTS } from './variants'

const spec = { storyId: 'nebulafunnelchart', variants: VARIANTS.NebulaFunnelChart }

chartBrowsersSuite(spec)
chartNarrowSuite(spec)
