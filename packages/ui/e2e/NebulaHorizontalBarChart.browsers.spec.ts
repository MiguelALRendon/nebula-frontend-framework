import { chartBrowsersSuite, chartNarrowSuite } from './chartSuites'
import { VARIANTS } from './variants'

const spec = { storyId: 'nebulahorizontalbarchart', variants: VARIANTS.NebulaHorizontalBarChart }

chartBrowsersSuite(spec)
chartNarrowSuite(spec)
