import { chartFocusRingSuite, chartMarkContrastSuite, chartTabStopSuite, chartTextContrastSuite } from './chartSuites'
import { axeSuite } from './suites'
import { VARIANTS } from './variants'

const spec = { storyId: 'nebularadarchart', variants: VARIANTS.NebulaRadarChart }

axeSuite(spec)
chartMarkContrastSuite(spec, 'dos-series', 'polygon.area', 'stroke', 2)
chartTextContrastSuite(spec, 'dos-series')
chartTabStopSuite(spec, 'dos-series', '[role="button"]')
chartFocusRingSuite(spec, 'dos-series', '[role="button"]', 'stroke')
