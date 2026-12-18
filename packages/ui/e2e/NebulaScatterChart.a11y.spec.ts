import { chartFocusRingSuite, chartMarkContrastSuite, chartTabStopSuite, chartTextContrastSuite } from './chartSuites'
import { axeSuite } from './suites'
import { VARIANTS } from './variants'

const spec = { storyId: 'nebulascatterchart', variants: VARIANTS.NebulaScatterChart }

axeSuite(spec)
chartMarkContrastSuite(spec, 'doce-puntos', 'circle.dot', 'fill', 12)
chartTextContrastSuite(spec, 'doce-puntos')
chartTabStopSuite(spec, 'doce-puntos', '[role="button"]')
chartFocusRingSuite(spec, 'doce-puntos', '[role="button"]', 'stroke')
