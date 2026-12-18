import { contrastSuite, textOverflowSuite } from './indicatorSuites'
import { narrowSuite } from './feedbackSuites'
import { axeSuite } from './suites'
import { VARIANTS } from './variants'

const spec = { storyId: 'nebulastat', variants: VARIANTS.NebulaStat }

axeSuite(spec)
narrowSuite(spec)
textOverflowSuite(spec)
contrastSuite(spec, [
  { selector: '.k', kind: 'texto' },
  { selector: '.num', kind: 'texto' },
  { selector: '.unit', kind: 'texto' },
  { selector: '.trend > span', kind: 'texto' },
  { selector: '.trend-ic', kind: 'icono' },
  { selector: '.cmp-text', kind: 'texto' },
  { selector: '.delta', kind: 'texto' },
])
