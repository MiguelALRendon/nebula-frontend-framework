import { chartBrowsersSuite, chartNarrowSuite } from './chartSuites'
import { VARIANTS } from './variants'

const spec = { storyId: 'nebularadarchart', variants: VARIANTS.NebulaRadarChart }

chartBrowsersSuite(spec)
chartNarrowSuite(spec)
