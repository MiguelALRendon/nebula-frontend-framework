import { densityShrinksSuite, densitySuite } from './suites'
import { VARIANTS } from './variants'

const spec = { storyId: 'nebulacommentthread', variants: VARIANTS.NebulaCommentThread }

densityShrinksSuite(spec, 'con-respuestas', '.thread')
densitySuite({ ...spec, variants: ['con-respuestas'] }, [{ selector: '.btn', count: 4 }])
densitySuite({ ...spec, variants: ['responder'] }, [{ selector: '.btn', count: 6 }])
