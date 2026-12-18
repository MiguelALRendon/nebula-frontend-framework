import { contrastSuite, textOverflowSuite } from './indicatorSuites'
import { narrowSuite } from './feedbackSuites'
import { axeSuite } from './suites'
import { VARIANTS } from './variants'

const spec = { storyId: 'nebulakbd', variants: VARIANTS.NebulaKbd }

axeSuite(spec)
narrowSuite(spec)
textOverflowSuite(spec)
contrastSuite(spec, [
  { selector: '.key > [aria-hidden="true"]', kind: 'texto' },
  { selector: '.sep > [aria-hidden="true"]', kind: 'texto' },
])
