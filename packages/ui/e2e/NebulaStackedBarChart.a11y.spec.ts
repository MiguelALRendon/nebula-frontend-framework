import { chartFocusRingSuite, chartMarkContrastSuite, chartTabStopSuite, chartTextContrastSuite } from './chartSuites'
import { axeSuite } from './suites'
import { VARIANTS } from './variants'

const spec = { storyId: 'nebulastackedbarchart', variants: VARIANTS.NebulaStackedBarChart }

axeSuite(spec)
chartMarkContrastSuite(spec, 'ocho-series', 'rect.seg', 'fill', 32)
chartTextContrastSuite(spec, 'ocho-series')
chartTabStopSuite(spec, 'absoluto', '[role="button"]', 'ArrowUp')
chartFocusRingSuite(spec, 'absoluto', '[role="button"]', 'stroke')
