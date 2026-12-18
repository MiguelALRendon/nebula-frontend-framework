import { chartDensitySuite } from './chartSuites'
import { VARIANTS } from './variants'

const spec = { storyId: 'nebulacombochart', variants: VARIANTS.NebulaComboChart }

chartDensitySuite(spec, 'dos-ejes', '[role="button"]', 6)
