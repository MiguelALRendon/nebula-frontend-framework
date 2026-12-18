import { chartDensitySuite } from './chartSuites'
import { VARIANTS } from './variants'

const spec = { storyId: 'nebulacalendarheatmap', variants: VARIANTS.NebulaCalendarHeatmap }

chartDensitySuite(spec, 'anual', '[role="button"]', 365)
