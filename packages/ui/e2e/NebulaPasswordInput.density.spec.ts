import { densitySuite, densityShrinksSuite } from './suites'

const spec = { storyId: 'nebulapasswordinput', variants: ['oculta', 'visible', 'nivel-0', 'nivel-1', 'nivel-2', 'nivel-3', 'nivel-4', 'vacio', 'hover', 'presionado', 'foco', 'deshabilitado'] }

densitySuite(spec, [{ selector: '.pw-input', count: 1 }, { selector: '.pw-eye', count: 1 }])
densityShrinksSuite(spec, 'oculta', '.pw')
