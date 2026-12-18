import { chartBrowsersSuite, chartNarrowSuite } from './chartSuites'
import { VARIANTS } from './variants'

const spec = { storyId: 'nebulawaterfallchart', variants: VARIANTS.NebulaWaterfallChart }

chartBrowsersSuite(spec)
chartNarrowSuite(spec)
