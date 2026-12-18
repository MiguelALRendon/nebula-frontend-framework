import { chartBrowsersSuite, chartNarrowSuite } from './chartSuites'
import { VARIANTS } from './variants'

const spec = { storyId: 'nebulachartlegend', variants: VARIANTS.NebulaChartLegend }

chartBrowsersSuite(spec, '.legend')
chartNarrowSuite(spec)
