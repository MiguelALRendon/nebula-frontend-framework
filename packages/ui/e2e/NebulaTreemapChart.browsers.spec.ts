import { chartBrowsersSuite, chartNarrowSuite } from './chartSuites'
import { VARIANTS } from './variants'

const spec = { storyId: 'nebulatreemapchart', variants: VARIANTS.NebulaTreemapChart }

chartBrowsersSuite(spec)
chartNarrowSuite(spec)
