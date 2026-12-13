import { densitySuite, densityShrinksSuite } from './suites'
import { VARIANTS } from './variants'

const spec = { storyId: 'nebularangeslider', variants: [...VARIANTS.NebulaRangeSlider] }

densitySuite(spec, [{ selector: '[role=slider]', count: 2 }])
densityShrinksSuite(spec, 'reposo', '.sl')
densitySuite({ storyId: spec.storyId, variants: ['con-marcas'] }, [{ selector: '.sl-mark', count: 5 }])
