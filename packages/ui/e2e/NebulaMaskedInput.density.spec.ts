import { densitySuite, densityShrinksSuite } from './suites'

const spec = { storyId: 'nebulamaskedinput', variants: ['vacio', 'parcial', 'invalido', 'clabe-invalida', 'completo', 'hover', 'presionado', 'foco', 'deshabilitado'] }

densitySuite(spec, [{ selector: '.mi-input', count: 1 }, { selector: '.mi-field', count: 1 }])
densityShrinksSuite(spec, 'vacio', '.mi')
