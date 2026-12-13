import { computed, ref, type Ref, type WritableComputedRef } from 'vue'

export function useShellValue<T>(prop: () => T | undefined, shared: Ref<T> | undefined, initial: T, emit: (value: T) => void): WritableComputedRef<T> {
  const local = ref(initial) as Ref<T>
  return computed({
    get: () => prop() ?? shared?.value ?? local.value,
    set: (value: T) => {
      local.value = value
      if (shared && prop() === undefined) shared.value = value
      emit(value)
    },
  })
}
