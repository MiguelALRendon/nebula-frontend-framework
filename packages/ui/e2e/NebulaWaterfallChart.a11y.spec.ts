import { chartFocusRingSuite, chartMarkContrastSuite, chartTabStopSuite, chartTextContrastSuite } from './chartSuites'
import { axeSuite } from './suites'
import { VARIANTS } from './variants'

const spec = { storyId: 'nebulawaterfallchart', variants: VARIANTS.NebulaWaterfallChart }

axeSuite(spec)
chartMarkContrastSuite(spec, 'flujo', 'rect.bar', 'fill', 5)
chartTextContrastSuite(spec, 'flujo')
chartTabStopSuite(spec, 'flujo', '[role="button"]')
chartFocusRingSuite(spec, 'flujo', '[role="button"]', 'stroke')
