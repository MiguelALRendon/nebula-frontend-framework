import { densitySuite, densityShrinksSuite } from './suites'
import { VARIANTS } from './variants'

const spec = { storyId: 'nebulapasswordinput', variants: [...VARIANTS.NebulaPasswordInput] }

densitySuite(spec, [
  { selector: '.pw-input', count: 1 },
  { selector: '.pw-eye', count: 1 },
])
densityShrinksSuite(spec, 'oculta', '.pw')
