import { densityShrinksSuite, densitySuite, surfaceSuite } from './suites'

const closed = ['cerrado', 'con-valor', 'hover', 'presionado', 'foco', 'deshabilitado']

densitySuite({ storyId: 'nebulamonthpicker', variants: ['con-valor'] }, [{ selector: 'button.mp-field', count: 1 }])
densityShrinksSuite({ storyId: 'nebulamonthpicker', variants: closed }, 'cerrado', '.mp')
surfaceSuite({ storyId: 'nebulamonthpicker', variants: ['abierto', 'abierto-con-limites'], fieldSelector: 'button.mp-field' }, 'NebulaMonthPicker', [{ selector: '.mp-month', min: 12 }, { selector: '.mp-head button', min: 2 }])
