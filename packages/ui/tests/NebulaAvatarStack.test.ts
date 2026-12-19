import { afterEach, describe, expect, it } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import NebulaAvatar from '../src/components/NebulaAvatar.vue'
import NebulaAvatarStack from '../src/components/NebulaAvatarStack.vue'

enableAutoUnmount(afterEach)

describe('NebulaAvatarStack', () => {
  const PEOPLE = [{ name: 'Ana Ruiz', hue: 10 }, { name: 'Beto Díaz' }, { name: 'Ceci Paz' }, { name: 'Dani Sol' }, { name: 'Eva Luna' }]

  it('muestra como máximo tres avatares y el resto como «+n» del mismo tamaño', () => {
    const w = mount(NebulaAvatarStack, { props: { people: PEOPLE } })
    const avatars = w.findAllComponents(NebulaAvatar)
    expect(avatars).toHaveLength(3)
    expect(avatars[0].props()).toMatchObject({ name: 'Ana Ruiz', hue: 10 })
    expect(avatars[0].props('size')).toBeUndefined()
    expect(w.find('.more').text()).toBe('+2')
    expect(w.find('.more').attributes('style')).toContain('--s: var(--avatar-size)')
  })

  it('el contador es tabular y el tamaño propio se aplica a todos', () => {
    const w = mount(NebulaAvatarStack, { props: { people: PEOPLE, size: 40 } })
    expect(w.find('.more').classes()).toContain('n-num')
    expect(w.find('.more').attributes('style')).toContain('--s: 40px')
  })

  it('con un máximo propio o pocas personas no muestra «+n»', () => {
    const w = mount(NebulaAvatarStack, { props: { people: PEOPLE, max: 5, size: 20 } })
    expect(w.findAllComponents(NebulaAvatar)).toHaveLength(5)
    expect(w.findAllComponents(NebulaAvatar)[0].props('size')).toBe(20)
    expect(w.find('.more').exists()).toBe(false)
    expect(
      mount(NebulaAvatarStack, { props: { people: PEOPLE.slice(0, 3) } })
        .find('.more')
        .exists(),
    ).toBe(false)
  })
})
