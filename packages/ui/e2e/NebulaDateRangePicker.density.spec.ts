import { densityShrinksSuite, densitySuite, surfaceSuite } from './suites'
import { VARIANTS } from './variants'

const closed = [...VARIANTS.NebulaDateRangePicker]

densitySuite({ storyId: 'nebuladaterangepicker', variants: ['con-rango'] }, [{ selector: 'button.dr-field', count: 1 }])
densityShrinksSuite({ storyId: 'nebuladaterangepicker', variants: closed }, 'cerrado', '.dr')
surfaceSuite({ storyId: 'nebuladaterangepicker', variants: ['abierto', 'parcial'], fieldSelector: 'button.dr-field' }, 'NebulaDateRangePicker', [
  { selector: '.cg-day', min: 28 },
  { selector: '.dr-shortcuts button', min: 2 },
  { selector: '.cg-head button', min: 2 },
])
