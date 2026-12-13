import { densityShrinksSuite, densitySuite, surfaceSuite } from './suites'
import { VARIANTS } from './variants'

const closed = [...VARIANTS.NebulaCascader]

densitySuite({ storyId: 'nebulacascader', variants: ['cerrado', 'con-ruta'] }, [{ selector: 'button.cs-field', count: 1 }])
densityShrinksSuite({ storyId: 'nebulacascader', variants: closed }, 'cerrado', '.cs-field')
surfaceSuite({ storyId: 'nebulacascader', variants: ['abierto', 'abierto-ruta'], fieldSelector: 'button.cs-field' }, 'NebulaCascader', [
  { selector: '.cs-node', min: 3 },
])
