import { densitySuite, densityShrinksSuite } from './suites'
import { VARIANTS } from './variants'

const spec = { storyId: 'nebulaslider', variants: [...VARIANTS.NebulaSlider] }

densitySuite(spec, [{ selector: '[role=slider]', count: 1 }])
densityShrinksSuite(spec, 'reposo', '.sl')
densitySuite({ storyId: spec.storyId, variants: ['con-marcas'] }, [{ selector: '.sl-mark', count: 5 }])
