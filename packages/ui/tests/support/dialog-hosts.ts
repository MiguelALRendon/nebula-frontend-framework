import { flushPromises, mount } from '@vue/test-utils'
import { defineComponent, h, type Component } from 'vue'

export async function settle(): Promise<void> {
  for (let turn = 0; turn < 3; turn += 1) {
    await flushPromises()
    await new Promise((resolve) => setTimeout(resolve, 0))
  }
}

export const mountHosts = (...hosts: Component[]) =>
  mount(defineComponent({ render: () => hosts.map((host) => h(host)) }), { attachTo: document.body, global: { stubs: { transition: false } } })

export const dialogNodes = () => [...document.body.querySelectorAll<HTMLElement>('[role="dialog"]')]
export const dialogNode = () => dialogNodes().at(-1)!
export const press = (selector: string) => dialogNode().querySelector<HTMLElement>(selector)!.click()
export const escape = () =>
  (document.activeElement ?? document.body).dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))

export function focusedButton(): HTMLButtonElement {
  const button = document.body.appendChild(document.createElement('button'))
  button.focus()
  return button
}
