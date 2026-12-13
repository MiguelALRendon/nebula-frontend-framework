import { densitySuite, densityShrinksSuite } from './suites'
import { VARIANTS } from './variants'

const spec = { storyId: 'nebulacheckboxgroup', variants: [...VARIANTS.NebulaCheckboxGroup] }

densitySuite(spec, [
  { selector: '[role=checkbox]', count: 4 },
  { selector: '.cg-row', count: 4 },
])
densityShrinksSuite(spec, 'reposo', '.cg')
