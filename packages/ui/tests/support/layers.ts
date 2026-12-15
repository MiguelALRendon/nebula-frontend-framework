import { flushPromises, mount } from '@vue/test-utils'
import { defineComponent, h, ref, type VNode } from 'vue'
import NebulaDialog from '../../src/components/NebulaDialog.vue'

export async function inDialog(content: () => VNode) {
  const open = ref(true)
  const view = mount(
    defineComponent({
      render: () =>
        h(NebulaDialog, { modelValue: open.value, title: 'Fondo', 'onUpdate:modelValue': (value: boolean) => (open.value = value) }, { default: content }),
    }),
    { attachTo: document.body },
  )
  await flushPromises()
  return { view, open }
}

export const node = (selector: string): HTMLElement | null => document.body.querySelector<HTMLElement>(selector)

export const levelOf = (element: HTMLElement): number => Number(/\+ (\d+)\)/.exec(element.style.zIndex)![1])

export const dialogLevel = (): number => levelOf(node('[aria-label="Fondo"]')!.closest<HTMLElement>('[data-modal-layer]')!)

export async function escape(target: EventTarget = document.activeElement ?? document.body): Promise<void> {
  target.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))
  await flushPromises()
}
