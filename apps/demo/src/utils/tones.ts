import type { Tone } from '@/data/mock'

export const toastTone = (tone: Tone): Exclude<Tone, 'neutral'> => (tone === 'neutral' ? 'info' : tone)

export const progressTone = (tone: Tone): 'primary' | 'warning' | 'error' | 'success' => (tone === 'neutral' || tone === 'info' ? 'primary' : tone)
