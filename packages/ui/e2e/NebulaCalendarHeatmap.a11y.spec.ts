import { chartFocusRingSuite, chartMarkContrastSuite, chartTabStopSuite, chartTextContrastSuite } from './chartSuites'
import { axeSuite } from './suites'
import { VARIANTS } from './variants'

const spec = { storyId: 'nebulacalendarheatmap', variants: VARIANTS.NebulaCalendarHeatmap }

axeSuite(spec)
chartMarkContrastSuite(spec, 'anual', 'rect.cell', 'stroke', 365)
chartTextContrastSuite(spec, 'anual')
chartTabStopSuite(spec, 'anual', '[role="button"]', 'ArrowDown')
chartFocusRingSuite(spec, 'anual', '[role="button"]', 'stroke')
