const TONES = ['success', 'info', 'warning', 'error']
const BLENDS = ['--link', '--text-2']
const BLEND_SHARE = 55

export function storyColor(index: number): string {
  const tone = TONES[index % TONES.length]
  const round = Math.floor(index / TONES.length)
  return round === 0 ? `var(--${tone}-ic)` : `color-mix(in srgb, var(--${tone}-ic) ${BLEND_SHARE}%, var(${BLENDS[(round - 1) % BLENDS.length]}))`
}
