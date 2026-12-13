import { densityShrinksSuite, densitySuite, surfaceSuite } from './suites'

densitySuite({ storyId: 'nebulatreeselect', variants: ['con-valor'] }, [{ selector: '.ts-field, .ts-clear', count: 2 }])
surfaceSuite({ storyId: 'nebulatreeselect', variants: ['abierto'], fieldSelector: '[role="combobox"]' }, 'arbol', [{ selector: '[role="treeitem"]', min: 3 }])
densityShrinksSuite({ storyId: 'nebulatreeselect', variants: ['con-valor'] }, 'con-valor', '.ts-field')
