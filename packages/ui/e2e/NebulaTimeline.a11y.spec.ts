import { contrastSuite, textOverflowSuite } from './indicatorSuites'
import { narrowSuite } from './feedbackSuites'
import { axeSuite } from './suites'
import { VARIANTS } from './variants'

const spec = { storyId: 'nebulatimeline', variants: VARIANTS.NebulaTimeline }

axeSuite(spec)
narrowSuite(spec)
textOverflowSuite(spec)
contrastSuite(spec, [
  { selector: '.title', kind: 'texto' },
  { selector: '.desc', kind: 'texto' },
  { selector: '.when', kind: 'texto' },
  { selector: '.empty', kind: 'texto' },
  { selector: '.marker-ic', kind: 'icono' },
  { selector: '.tag .text', kind: 'texto' },
  { selector: '.tag .ic', kind: 'icono' },
])
