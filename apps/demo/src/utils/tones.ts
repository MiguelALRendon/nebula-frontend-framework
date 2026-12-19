import type { Tone } from '@/data/mock'

export const progressTone = (tone: Tone): 'primary' | 'warning' | 'error' | 'success' => (tone === 'info' ? 'primary' : tone)
