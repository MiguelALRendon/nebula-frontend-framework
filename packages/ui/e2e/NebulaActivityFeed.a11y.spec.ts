import { contrastSuite, textOverflowSuite } from './indicatorSuites'
import { narrowSuite } from './feedbackSuites'
import { axeSuite } from './suites'
import { VARIANTS } from './variants'

const spec = { storyId: 'nebulaactivityfeed', variants: VARIANTS.NebulaActivityFeed }

axeSuite(spec)
narrowSuite(spec)
textOverflowSuite(spec)
contrastSuite(spec, [
  { selector: '.heading', kind: 'texto' },
  { selector: '.actor', kind: 'texto' },
  { selector: '.text', kind: 'texto' },
  { selector: '.when', kind: 'texto' },
  { selector: '.marker', kind: 'icono' },
  { selector: '.empty', kind: 'texto' },
])
