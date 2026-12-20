import type { MenuItem, IconName } from '@miguelalrendon/ui'

interface StatusLook {
  label: string
  icon: IconName
}

interface StatusMenuOptions<S extends string> {
  meta: Record<S, StatusLook>
  isChecked: (status: S) => boolean
  pick: (status: S) => void
  describe?: (status: S, look: StatusLook) => string
}

export function statusMenuItems<S extends string>({ meta, isChecked, pick, describe }: StatusMenuOptions<S>): MenuItem[] {
  return (Object.keys(meta) as S[]).map((status) => ({
    label: describe ? describe(status, meta[status]) : meta[status].label,
    icon: meta[status].icon,
    checked: isChecked(status),
    action: () => pick(status),
  }))
}
