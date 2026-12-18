import { densityShrinksSuite, densitySuite } from './suites'
import { VARIANTS } from './variants'

densityShrinksSuite({ storyId: 'nebulastatuspipeline', variants: VARIANTS.NebulaStatusPipeline }, 'cuatro', '.pipeline')
densitySuite({ storyId: 'nebulastatuspipeline', variants: ['cuatro'] }, [{ selector: '.marker', count: 4 }])
