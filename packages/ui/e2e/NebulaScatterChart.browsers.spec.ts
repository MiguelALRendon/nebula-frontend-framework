import { chartBrowsersSuite, chartNarrowSuite } from './chartSuites'
import { VARIANTS } from './variants'

const spec = { storyId: 'nebulascatterchart', variants: VARIANTS.NebulaScatterChart }

chartBrowsersSuite(spec)
chartNarrowSuite(spec)
