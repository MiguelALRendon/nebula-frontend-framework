import { densityShrinksSuite, densitySuite, surfaceSuite } from './suites'

const closed = ['cerrado', 'hover', 'presionado', 'foco', 'con-ruta', 'error', 'deshabilitado']

densitySuite({ storyId: 'nebulacascader', variants: ['cerrado', 'con-ruta'] }, [{ selector: 'button.cs-field', count: 1 }])
densityShrinksSuite({ storyId: 'nebulacascader', variants: closed }, 'cerrado', '.cs-field')
surfaceSuite({ storyId: 'nebulacascader', variants: ['abierto', 'abierto-ruta'], fieldSelector: 'button.cs-field' }, 'NebulaCascader', [{ selector: '.cs-node', min: 3 }])
