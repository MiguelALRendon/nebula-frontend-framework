import { chartMarkContrastSuite } from './chartSuites'
import { axeSuite } from './suites'
import { VARIANTS } from './variants'

const spec = { storyId: 'nebulagaugechart', variants: VARIANTS.NebulaGaugeChart }

axeSuite(spec)
chartMarkContrastSuite(spec, 'umbrales', '.segment', 'stroke', 3)
