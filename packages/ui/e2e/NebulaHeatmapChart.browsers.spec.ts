import { chartBrowsersSuite, chartNarrowSuite } from './chartSuites'
import { VARIANTS } from './variants'

const spec = { storyId: 'nebulaheatmapchart', variants: VARIANTS.NebulaHeatmapChart }

chartBrowsersSuite(spec)
chartNarrowSuite(spec)
