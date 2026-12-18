import { densityShrinksSuite, densitySuite } from './suites'
import { VARIANTS } from './variants'

densityShrinksSuite({ storyId: 'nebulaprintview', variants: VARIANTS.NebulaPrintView }, 'con-boton', '.btn')
densitySuite({ storyId: 'nebulaprintview', variants: ['con-boton'] }, [{ selector: '.btn', count: 1 }])
