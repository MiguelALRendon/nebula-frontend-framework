import { browsersSuite } from './suites'
import { VARIANTS } from './variants'

browsersSuite({ storyId: 'nebulapasswordinput', variants: [...VARIANTS.NebulaPasswordInput] }, '.pw')
