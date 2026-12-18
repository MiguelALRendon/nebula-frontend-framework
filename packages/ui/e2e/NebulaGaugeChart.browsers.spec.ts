import { chartBrowsersSuite, chartNarrowSuite } from './chartSuites'
import { VARIANTS } from './variants'

const spec = { storyId: 'nebulagaugechart', variants: VARIANTS.NebulaGaugeChart }

chartBrowsersSuite(spec)
chartNarrowSuite(spec)
