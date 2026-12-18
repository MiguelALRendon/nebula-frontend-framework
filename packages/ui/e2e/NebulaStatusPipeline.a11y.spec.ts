import { contrastSuite, textOverflowSuite } from './indicatorSuites'
import { narrowSuite } from './feedbackSuites'
import { axeSuite } from './suites'
import { VARIANTS } from './variants'

const spec = { storyId: 'nebulastatuspipeline', variants: VARIANTS.NebulaStatusPipeline }

axeSuite(spec)
narrowSuite(spec)
textOverflowSuite(spec)
contrastSuite(spec, [
  { selector: '.label', kind: 'texto' },
  { selector: '.marker', kind: 'texto' },
  { selector: '.empty', kind: 'texto' },
  { selector: '.tag .text', kind: 'texto' },
  { selector: '.tag .ic', kind: 'icono' },
])
