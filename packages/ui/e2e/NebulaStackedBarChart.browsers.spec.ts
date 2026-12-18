import { chartBrowsersSuite, chartNarrowSuite } from './chartSuites'
import { VARIANTS } from './variants'

const spec = { storyId: 'nebulastackedbarchart', variants: VARIANTS.NebulaStackedBarChart }

chartBrowsersSuite(spec)
chartNarrowSuite(spec)
