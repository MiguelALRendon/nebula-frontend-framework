import { densityShrinksSuite, densitySuite, surfaceSuite } from './suites'
import { VARIANTS } from './variants'

const closed = [...VARIANTS.NebulaMonthPicker]

densitySuite({ storyId: 'nebulamonthpicker', variants: ['con-valor'] }, [{ selector: 'button.mp-field', count: 1 }])
densityShrinksSuite({ storyId: 'nebulamonthpicker', variants: closed }, 'cerrado', '.mp')
surfaceSuite({ storyId: 'nebulamonthpicker', variants: ['abierto', 'abierto-con-limites'], fieldSelector: 'button.mp-field' }, 'NebulaMonthPicker', [
  { selector: '.mp-month', min: 12 },
  { selector: '.mp-head button', min: 2 },
])
