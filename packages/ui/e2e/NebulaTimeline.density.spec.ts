import { densityShrinksSuite, densitySuite } from './suites'
import { VARIANTS } from './variants'

densityShrinksSuite({ storyId: 'nebulatimeline', variants: VARIANTS.NebulaTimeline }, 'muchos', '.timeline')
densitySuite({ storyId: 'nebulatimeline', variants: ['muchos'] }, [{ selector: '.marker', count: 4 }])
