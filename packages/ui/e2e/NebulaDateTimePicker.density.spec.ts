import { densityShrinksSuite, densitySuite, surfaceSuite } from './suites'
import { VARIANTS } from './variants'

const closed = [...VARIANTS.NebulaDateTimePicker]

densitySuite({ storyId: 'nebuladatetimepicker', variants: ['con-valor'] }, [{ selector: 'button.dt-field', count: 1 }])
densityShrinksSuite({ storyId: 'nebuladatetimepicker', variants: closed }, 'cerrado', '.dt')
surfaceSuite({ storyId: 'nebuladatetimepicker', variants: ['abierto', 'abierto-vacio'], fieldSelector: 'button.dt-field' }, 'NebulaDateTimePicker', [
  { selector: '.cg-day', min: 28 },
  { selector: '.tc-opt', min: 24 },
  { selector: '.cg-head button', min: 2 },
])
