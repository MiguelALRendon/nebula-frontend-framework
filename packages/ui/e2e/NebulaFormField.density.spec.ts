import { densityShrinksSuite, densitySuite } from './suites'

const spec = { storyId: 'nebulaformfield', variants: ['normal', 'error'] }

densitySuite(spec, [{ selector: '.control', count: 1 }])
densityShrinksSuite(spec, 'normal', '.ff')
densityShrinksSuite(spec, 'error', '.ff')
