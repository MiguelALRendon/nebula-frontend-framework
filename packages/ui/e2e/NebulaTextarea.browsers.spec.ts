import { browsersSuite } from './suites'

browsersSuite({ storyId: 'nebulatextarea', variants: ['vacio', 'con-texto', 'hover', 'presionado', 'foco', 'limite-cercano', 'limite-alcanzado', 'error', 'deshabilitado', 'maximo-filas', 'sin-autoajuste'] }, '.ta')
