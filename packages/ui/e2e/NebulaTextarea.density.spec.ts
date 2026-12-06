import { densitySuite, densityShrinksSuite } from './suites'

const spec = { storyId: 'nebulatextarea', variants: ['vacio', 'con-texto', 'hover', 'presionado', 'foco', 'limite-cercano', 'limite-alcanzado', 'error', 'deshabilitado', 'maximo-filas', 'sin-autoajuste'] }

densitySuite(spec, [{ selector: '.ta-input', count: 1 }])
densityShrinksSuite(spec, 'vacio', '.ta')
