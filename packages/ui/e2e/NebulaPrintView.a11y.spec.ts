import { contrastSuite, textOverflowSuite } from './indicatorSuites'
import { narrowSuite } from './feedbackSuites'
import { axeSuite } from './suites'
import { VARIANTS } from './variants'

const spec = { storyId: 'nebulaprintview', variants: VARIANTS.NebulaPrintView }

axeSuite(spec)
narrowSuite(spec)
textOverflowSuite(spec)
contrastSuite(spec, [
  { selector: 'h3', kind: 'texto' },
  { selector: '.print-content p:first-of-type', kind: 'texto' },
  { selector: '.btn-label', kind: 'texto' },
  { selector: '.btn-icon', kind: 'icono' },
])
