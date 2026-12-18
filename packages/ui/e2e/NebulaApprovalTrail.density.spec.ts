import { densityShrinksSuite, densitySuite } from './suites'
import { VARIANTS } from './variants'

densityShrinksSuite({ storyId: 'nebulaapprovaltrail', variants: VARIANTS.NebulaApprovalTrail }, 'muchas', '.trail')
densitySuite({ storyId: 'nebulaapprovaltrail', variants: ['muchas'] }, [{ selector: '.tag', count: 4 }])
