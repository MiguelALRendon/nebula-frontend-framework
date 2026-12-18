import { chartBrowsersSuite, chartNarrowSuite } from './chartSuites'
import { VARIANTS } from './variants'

const spec = { storyId: 'nebulabulletchart', variants: VARIANTS.NebulaBulletChart }

chartBrowsersSuite(spec)
chartNarrowSuite(spec)
