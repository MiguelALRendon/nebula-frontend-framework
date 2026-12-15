import { afterEach, describe, expect, it } from 'vitest'
import { confirm, dialogs, prompt, resetDialogs, resolveDialog, createDialogsStore, NEBULA_DIALOGS } from '../src/stores/dialogs'
import { mount, flushPromises } from '@vue/test-utils'
import NebulaConfirm from '../src/components/NebulaConfirm.vue'

const head = () => dialogs[0]

afterEach(() => {
  resetDialogs()
  document.body.innerHTML = ''
})

describe('servicio de diálogos', () => {
  it('tres llamadas se encolan y se resuelven en orden', async () => {
    const answers: unknown[] = []
    const all = Promise.all(
      [confirm({ title: 'uno' }), prompt({ title: 'dos' }), confirm({ title: 'tres' })].map((call) => call.then((value) => answers.push(value))),
    )
    expect(dialogs.map((entry) => entry.options.title)).toEqual(['uno', 'dos', 'tres'])
    resolveDialog(head().id, true)
    resolveDialog(head().id, 'Ana')
    resolveDialog(head().id, false)
    await all
    expect(answers).toEqual([true, 'Ana', false])
    expect(dialogs).toHaveLength(0)
  })

  it('queda pendiente hasta resolverse y la segunda resolución se ignora', async () => {
    let settled: boolean | undefined
    const call = confirm({ title: 'x' }).then((value) => (settled = value))
    await Promise.resolve()
    expect(settled).toBeUndefined()
    const { id } = head()
    resolveDialog(id, true)
    resolveDialog(id, false)
    resolveDialog(999_999, false)
    await call
    expect(settled).toBe(true)
  })

  it('resetDialogs cancela los pendientes: false en confirmaciones y null en peticiones', async () => {
    const calls = [confirm({ title: 'a' }), prompt({ title: 'b' })] as const
    resetDialogs()
    await expect(Promise.all(calls)).resolves.toEqual([false, null])
    expect(dialogs).toHaveLength(0)
  })

  it('recuerda quién abrió la cadena', () => {
    const opener = document.body.appendChild(document.createElement('button'))
    opener.focus()
    confirm({ title: 'a' })
    opener.blur()
    prompt({ title: 'b' })
    expect(dialogs.map((entry) => entry.opener)).toEqual([opener, opener])
  })
})

describe('createDialogsStore', () => {
  it('dos instancias no comparten estado y la fachada global sigue aparte', async () => {
    const [one, two] = [createDialogsStore(), createDialogsStore()]
    const answer = one.confirm({ title: 'A' })
    void two.prompt({ title: 'B' })
    expect([one.dialogs.length, two.dialogs.length, dialogs.length]).toEqual([1, 1, 0])
    one.resolveDialog(one.dialogs[0].id, true)
    await expect(answer).resolves.toBe(true)
    two.resetDialogs()
    expect(two.dialogs).toHaveLength(0)
  })

  it('el anfitrión inyecta la instancia que se le provee', async () => {
    const store = createDialogsStore()
    const view = mount(NebulaConfirm, { attachTo: document.body, global: { provide: { [NEBULA_DIALOGS as symbol]: store } } })
    void store.confirm({ title: 'Inyectada' })
    await flushPromises()
    await flushPromises()
    expect(document.body.querySelector('[aria-label="Inyectada"]')).not.toBeNull()
    store.resetDialogs()
    view.unmount()
  })
})
