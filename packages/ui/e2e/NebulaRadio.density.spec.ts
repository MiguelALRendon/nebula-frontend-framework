import { densitySuite, densityShrinksSuite } from './suites'
import { VARIANTS } from './variants'

const spec = { storyId: 'nebularadio', variants: [...VARIANTS.NebulaRadio] }

densitySuite(spec, [
  { selector: '[role=radio]', count: 2 },
  { selector: '.nr', count: 2 },
])
densityShrinksSuite(spec, 'reposo', '.nr')
