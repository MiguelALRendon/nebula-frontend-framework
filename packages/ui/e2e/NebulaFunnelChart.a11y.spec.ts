import { chartFocusRingSuite, chartMarkContrastSuite, chartTabStopSuite } from './chartSuites'
import { axeSuite } from './suites'
import { VARIANTS } from './variants'

const spec = { storyId: 'nebulafunnelchart', variants: VARIANTS.NebulaFunnelChart }

axeSuite(spec)
chartMarkContrastSuite(spec, 'conversion', 'polygon', 'fill', 4)
chartTabStopSuite(spec, 'conversion', 'button.stage')
chartFocusRingSuite(spec, 'conversion', 'button.stage', 'outline-color')
