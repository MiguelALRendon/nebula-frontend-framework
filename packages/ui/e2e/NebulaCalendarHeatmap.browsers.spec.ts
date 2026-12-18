import { chartBrowsersSuite, chartNarrowSuite } from './chartSuites'
import { VARIANTS } from './variants'

const spec = { storyId: 'nebulacalendarheatmap', variants: VARIANTS.NebulaCalendarHeatmap }

chartBrowsersSuite(spec)
chartNarrowSuite(spec)
