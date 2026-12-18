import { chartBrowsersSuite, chartNarrowSuite } from './chartSuites'
import { VARIANTS } from './variants'

const spec = { storyId: 'nebulacombochart', variants: VARIANTS.NebulaComboChart }

chartBrowsersSuite(spec)
chartNarrowSuite(spec)
