import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import NebulaGlassMenu from '../../src/components/NebulaGlassMenu.vue'

export const menuHost = (): VueWrapper => mount(NebulaGlassMenu, { attachTo: document.body })
export const menuElement = () => document.querySelector<HTMLElement>('.gmenu')
export const menuItems = () => [...document.querySelectorAll<HTMLButtonElement>('[role="menuitem"]')]
export async function pressKey(key: string): Promise<void> {
  document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }))
  await flushPromises()
}
