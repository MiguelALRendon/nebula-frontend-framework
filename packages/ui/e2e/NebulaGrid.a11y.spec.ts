import { contrastSuite, textOverflowSuite } from './indicatorSuites'
import { narrowSuite } from './feedbackSuites'
import { axeSuite } from './suites'
import { VARIANTS } from './variants'

const spec = { storyId: 'nebulagrid', variants: VARIANTS.NebulaGrid }

axeSuite(spec)
narrowSuite(spec)
textOverflowSuite(spec)
contrastSuite(spec, [{ selector: '.item', kind: 'texto' }])
