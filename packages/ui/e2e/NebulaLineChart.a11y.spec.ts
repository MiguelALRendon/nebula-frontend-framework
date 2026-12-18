import { chartFocusRingSuite, chartMarkContrastSuite, chartTabStopSuite, chartTextContrastSuite } from './chartSuites'
import { axeSuite } from './suites'
import { VARIANTS } from './variants'

const spec = { storyId: 'nebulalinechart', variants: VARIANTS.NebulaLineChart }

axeSuite(spec)
chartMarkContrastSuite(spec, 'ocho-series', 'polyline', 'stroke', 8)
chartTextContrastSuite(spec, 'ocho-series')
chartTabStopSuite(spec, 'ocho-series', '[role="button"]')
chartFocusRingSuite(spec, 'ocho-series', '[role="button"]', 'stroke')
