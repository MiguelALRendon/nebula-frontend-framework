import { densitySuite, densityShrinksSuite } from './suites'
import { VARIANTS } from './variants'

const spec = { storyId: 'nebularadiogroup', variants: [...VARIANTS.NebulaRadioGroup] }

densitySuite(spec, [
  { selector: '[role=radio]', count: 3 },
  { selector: '.nr', count: 3 },
])
densityShrinksSuite(spec, 'reposo', '.ng')
