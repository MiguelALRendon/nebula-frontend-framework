import { chartFocusRingSuite, chartMarkContrastSuite, chartTabStopSuite, chartTextContrastSuite } from './chartSuites'
import { axeSuite } from './suites'
import { VARIANTS } from './variants'

const spec = { storyId: 'nebulaheatmapchart', variants: VARIANTS.NebulaHeatmapChart }

axeSuite(spec)
chartMarkContrastSuite(spec, 'matriz', 'rect.cell', 'stroke', 12)
chartTextContrastSuite(spec, 'matriz')
chartTabStopSuite(spec, 'matriz', '[role="button"]')
chartFocusRingSuite(spec, 'matriz', '[role="button"]', 'stroke')
