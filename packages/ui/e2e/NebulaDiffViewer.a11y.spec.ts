import { contrastSuite, textOverflowSuite } from './indicatorSuites'
import { narrowSuite } from './feedbackSuites'
import { axeSuite } from './suites'
import { VARIANTS } from './variants'

const spec = { storyId: 'nebuladiffviewer', variants: VARIANTS.NebulaDiffViewer }

axeSuite(spec)
narrowSuite(spec)
textOverflowSuite(spec)
contrastSuite(spec, [
  { selector: 'thead th', kind: 'texto' },
  { selector: '.name', kind: 'texto' },
  { selector: '.old', kind: 'texto' },
  { selector: '.new', kind: 'texto' },
  { selector: '.same', kind: 'texto' },
  { selector: '.none', kind: 'texto' },
  { selector: '.tag .text', kind: 'texto' },
  { selector: '.tag .ic', kind: 'icono' },
  { selector: '.none-ic', kind: 'icono' },
  { selector: '.empty', kind: 'texto' },
])
