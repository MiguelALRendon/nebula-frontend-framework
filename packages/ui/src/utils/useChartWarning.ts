import { watch } from 'vue'
import { useI18n } from './i18n'
import { warnOnce } from './chartScale'

export function useChartWarning(failing: () => boolean, key: string): void {
  const i18n = useI18n()
  watch(
    () => [failing(), i18n.locale] as const,
    ([bad]) => {
      if (bad) warnOnce(i18n.t(key))
    },
    { immediate: true },
  )
}
