import { contrastSuite, textOverflowSuite } from './indicatorSuites'
import { narrowSuite } from './feedbackSuites'
import { axeSuite } from './suites'
import { VARIANTS } from './variants'

const spec = { storyId: 'nebulaapprovaltrail', variants: VARIANTS.NebulaApprovalTrail }

axeSuite(spec)
narrowSuite(spec)
textOverflowSuite(spec)
contrastSuite(spec, [
  { selector: '.name', kind: 'texto' },
  { selector: '.when', kind: 'texto' },
  { selector: '.note', kind: 'texto' },
  { selector: '.empty', kind: 'texto' },
  { selector: '.tag .text', kind: 'texto' },
  { selector: '.tag .ic', kind: 'icono' },
])
