import { chartBrowsersSuite, chartNarrowSuite } from './chartSuites'
import { VARIANTS } from './variants'

const spec = { storyId: 'nebulalinechart', variants: VARIANTS.NebulaLineChart }

chartBrowsersSuite(spec)
chartNarrowSuite(spec)
