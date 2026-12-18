import { chartFocusRingSuite, chartMarkContrastSuite, chartTabStopSuite } from './chartSuites'
import { axeSuite } from './suites'
import { VARIANTS } from './variants'

const spec = { storyId: 'nebulahorizontalbarchart', variants: VARIANTS.NebulaHorizontalBarChart }

axeSuite(spec)
chartMarkContrastSuite(spec, 'ranking', '.fill', 'backgroundColor', 4)
chartTabStopSuite(spec, 'ranking', 'button.row')
chartFocusRingSuite(spec, 'ranking', 'button.row', 'outline-color')
