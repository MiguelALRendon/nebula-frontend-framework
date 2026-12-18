import { chartFocusRingSuite, chartMarkContrastSuite, chartTabStopSuite } from './chartSuites'
import { axeSuite } from './suites'
import { VARIANTS } from './variants'

const spec = { storyId: 'nebulachartlegend', variants: VARIANTS.NebulaChartLegend }

axeSuite(spec)
chartMarkContrastSuite(spec, 'ocho', '.swatch', 'backgroundColor', 8)
chartTabStopSuite(spec, 'tres', 'button.legend-item')
chartFocusRingSuite(spec, 'tres', 'button.legend-item', 'outline-color')
