import { browsersSuite } from './suites'

browsersSuite({ storyId: 'nebulaotpinput', variants: ['vacio', 'hover', 'foco', 'parcial', 'completo', 'error', 'deshabilitado'] }, '.otp')
