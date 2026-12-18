import { chartFocusRingSuite, chartMarkContrastSuite, chartTabStopSuite } from './chartSuites'
import { axeSuite } from './suites'
import { VARIANTS } from './variants'

const spec = { storyId: 'nebulatreemapchart', variants: VARIANTS.NebulaTreemapChart }

axeSuite(spec)
chartMarkContrastSuite(spec, 'jerarquia', 'rect.tile', 'fill', 4)
chartTabStopSuite(spec, 'jerarquia', '[role="button"]')
chartFocusRingSuite(spec, 'jerarquia', '[role="button"]', 'stroke')
