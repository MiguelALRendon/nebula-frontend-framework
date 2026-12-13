import { densityShrinksSuite, densitySuite, surfaceSuite } from './suites'
import { VARIANTS } from './variants'

const closed = [...VARIANTS.NebulaTimePicker]

densitySuite({ storyId: 'nebulatimepicker', variants: ['con-valor'] }, [
  { selector: '.tp-input', count: 1 },
  { selector: '.tp-open', count: 1 },
])
densityShrinksSuite({ storyId: 'nebulatimepicker', variants: closed }, 'cerrado', '.tp')
surfaceSuite(
  { storyId: 'nebulatimepicker', variants: ['abierto', 'abierto-con-limites'], fieldSelector: '.tp-open', ariaSelector: '.tp-input' },
  'NebulaTimePicker',
  [{ selector: '.tc-opt', min: 24 }],
)
