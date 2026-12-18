import { chartDensitySuite } from './chartSuites'
import { VARIANTS } from './variants'

const spec = { storyId: 'nebulahorizontalbarchart', variants: VARIANTS.NebulaHorizontalBarChart }

chartDensitySuite(spec, 'ranking', 'button.row', 4)
