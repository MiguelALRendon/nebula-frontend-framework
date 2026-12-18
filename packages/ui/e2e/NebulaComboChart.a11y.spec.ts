import { chartFocusRingSuite, chartMarkContrastSuite, chartTabStopSuite, chartTextContrastSuite } from './chartSuites'
import { axeSuite } from './suites'
import { VARIANTS } from './variants'

const spec = { storyId: 'nebulacombochart', variants: VARIANTS.NebulaComboChart }

axeSuite(spec)
chartMarkContrastSuite(spec, 'dos-ejes', 'polyline', 'stroke', 1)
chartTextContrastSuite(spec, 'dos-ejes')
chartTabStopSuite(spec, 'dos-ejes', '[role="button"]')
chartFocusRingSuite(spec, 'dos-ejes', '[role="button"]', 'stroke')
