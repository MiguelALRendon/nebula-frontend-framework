import { densitySuite, densityShrinksSuite } from './suites'

const spec = { storyId: 'nebulaslider', variants: ['reposo', 'hover', 'presionado', 'foco', 'deshabilitado', 'con-marcas', 'en-el-limite'] }

densitySuite(spec, [{ selector: '[role=slider]', count: 1 }])
densityShrinksSuite(spec, 'reposo', '.sl')
densitySuite({ storyId: spec.storyId, variants: ['con-marcas'] }, [{ selector: '.sl-mark', count: 5 }])
