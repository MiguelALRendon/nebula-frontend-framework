import { densityShrinksSuite, densitySuite } from './suites'
import { VARIANTS } from './variants'

densityShrinksSuite({ storyId: 'nebulaactivityfeed', variants: VARIANTS.NebulaActivityFeed }, 'varios-dias', '.feed')
densitySuite({ storyId: 'nebulaactivityfeed', variants: ['varios-dias'] }, [{ selector: '.marker', count: 6 }])
