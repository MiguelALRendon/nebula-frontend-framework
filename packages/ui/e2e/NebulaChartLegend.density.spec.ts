import { chartDensitySuite } from './chartSuites'
import { VARIANTS } from './variants'

const spec = { storyId: 'nebulachartlegend', variants: VARIANTS.NebulaChartLegend }

chartDensitySuite(spec, 'tres', 'button.legend-item', 3)
