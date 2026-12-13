import { densitySuite } from './suites'

densitySuite({ storyId: 'nebulalink', variants: ['default'] }, [{ selector: '.n-link', count: 1 }])
densitySuite({ storyId: 'nebulalink', variants: ['texto'] }, [{ selector: '.n-link', count: 1 }])
