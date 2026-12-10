import { densityShrinksSuite, densitySuite, surfaceSuite } from './suites'

const closed = ['vacio', 'hover', 'presionado', 'foco', 'con-etiquetas', 'maximo', 'error', 'deshabilitado']

densitySuite({ storyId: 'nebulamultiselect', variants: ['vacio'] }, [{ selector: '.ms-field', count: 1 }])
densitySuite({ storyId: 'nebulamultiselect', variants: ['con-etiquetas', 'maximo'] }, [{ selector: '.tag-chip-remove', count: 2 }])
densityShrinksSuite({ storyId: 'nebulamultiselect', variants: closed }, 'vacio', '.ms-field')
surfaceSuite({ storyId: 'nebulamultiselect', variants: ['abierto'], fieldSelector: '.ms-input' }, 'NebulaMultiSelect', [{ selector: '.ms-option', min: 5 }])
