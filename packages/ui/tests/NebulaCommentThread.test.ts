import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { enableAutoUnmount, flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import NebulaCommentThread, { type ThreadComment } from '../src/components/NebulaCommentThread.vue'
import NebulaFileUpload from '../src/components/NebulaFileUpload.vue'
import NebulaAvatar from '../src/components/NebulaAvatar.vue'
import { NebulaCommentThread as Exported } from '../src/index'
import { setLocale } from '../src/utils/i18n'
import { setRegion } from '../src/utils/region'

enableAutoUnmount(afterEach)
afterEach(() => {
  setLocale('es')
  setRegion('mx')
  document.body.innerHTML = ''
})

const AT = '2026-12-04T15:30:00'
const comments: ThreadComment[] = [
  { id: 1, author: 'Ana Pérez', at: AT, body: 'Hola @luis, revisa esto' },
  { id: 2, author: 'Luis Gómez', at: AT, body: 'Listo', parentId: 1 },
  { id: 3, author: 'Marta Ríos', at: AT, body: 'Otro tema' },
]
const mentions = [{ id: 'luis', label: 'Luis Gómez' }]

const thread = (props: Record<string, unknown> = {}) => mount(NebulaCommentThread, { props: { comments, ...props }, attachTo: document.body })
const area = (view: VueWrapper, index = 0) => view.findAll('textarea')[index]
const type = async (view: VueWrapper, text: string, index = 0) => {
  const element = area(view, index).element as HTMLTextAreaElement
  element.value = text
  element.setSelectionRange(text.length, text.length)
  await area(view, index).trigger('input')
}
const events = (view: VueWrapper, name: string) => view.emitted(name) ?? []

describe('NebulaCommentThread', () => {
  it('sin comentarios muestra el texto vacío y conserva el redactor', () => {
    const view = thread({ comments: [] })
    expect(view.find('.empty').text()).toBe('Sin comentarios')
    expect(view.find('ul.comments').exists()).toBe(false)
    expect(view.findAll('textarea')).toHaveLength(1)
  })

  it('con algo que no es lista tampoco falla', () => {
    expect(thread({ comments: null }).find('.empty').exists()).toBe(true)
    expect(thread({ comments: [null, comments[0]] }).findAll('.item')).toHaveLength(1)
  })

  it('pinta autor, fecha y cuerpo y anida las respuestas bajo su comentario', () => {
    const view = thread()
    const roots = view.findAll('ul.comments > li')
    expect(roots).toHaveLength(2)
    expect(roots[0].findAll('ul.replies > li')).toHaveLength(1)
    expect(roots[0].find('ul.replies').attributes('aria-label')).toBe('Respuestas a Ana Pérez')
    expect(roots[0].find('.author').text()).toBe('Ana Pérez')
    expect(roots[0].find('time').attributes('datetime')).toBe(new Date(AT).toISOString())
    expect(view.findAllComponents(NebulaAvatar).map((avatar) => avatar.props('name'))).toEqual(['Ana Pérez', 'Luis Gómez', 'Marta Ríos'])
    expect(view.find('section').attributes('aria-label')).toBe('Comentarios')
  })

  it('un padre huérfano, propio o en ciclo deja el comentario en la raíz y las respuestas a respuestas se agrupan', () => {
    const view = thread({
      comments: [
        { id: 'a', author: 'A', at: AT, body: 'huérfano', parentId: 'no-existe' },
        { id: 'b', author: 'B', at: AT, body: 'propio', parentId: 'b' },
        { id: 'c', author: 'C', at: AT, body: 'ciclo 1', parentId: 'd' },
        { id: 'd', author: 'D', at: AT, body: 'ciclo 2', parentId: 'c' },
        { id: 'e', author: 'E', at: AT, body: 'raíz' },
        { id: 'f', author: 'F', at: AT, body: 'hija', parentId: 'e' },
        { id: 'g', author: 'G', at: AT, body: 'nieta', parentId: 'f' },
      ],
    })
    expect(view.findAll('ul.comments > li')).toHaveLength(5)
    expect(view.findAll('.item')).toHaveLength(7)
    const family = view.findAll('ul.comments > li')[4]
    expect(family.findAll('ul.replies > li').map((item) => item.find('.author').text())).toEqual(['F', 'G'])
  })

  it('los ids repetidos se conservan todos', () => {
    expect(thread({ comments: [comments[0], { ...comments[0], body: 'copia' }] }).findAll('.item')).toHaveLength(2)
  })

  it('el cuerpo es texto: las marcas se ven literales', () => {
    const view = thread({ comments: [{ id: 1, author: 'A', at: AT, body: '<img src=x onerror=alert(1)> <b>x</b>' }] })
    expect(view.find('img[src="x"]').exists()).toBe(false)
    expect(view.find('.body').text()).toBe('<img src=x onerror=alert(1)> <b>x</b>')
    expect(readFileSync(resolve(__dirname, '../src/components/NebulaCommentThread.vue'), 'utf8')).not.toMatch(/v-html|innerHTML|fetch|localStorage|axios/)
  })

  it('la mención conocida se pinta con su etiqueta y la desconocida queda literal', () => {
    const view = thread({ mentions, comments: [{ id: 1, author: 'A', at: AT, body: '@luis y @luisa' }] })
    expect(view.findAll('.mention').map((chip) => chip.text())).toEqual(['@Luis Gómez'])
    expect(view.find('.body').text()).toBe('@Luis Gómez y @luisa')
  })

  it('cambiar las opciones de mención no altera los chips ya pintados', async () => {
    const view = thread({ mentions, mentionOptions: [] })
    await view.setProps({ mentionOptions: [{ id: 'otro', label: 'Otro' }] })
    expect(view.findAll('.mention').map((chip) => chip.text())).toEqual(['@Luis Gómez'])
  })

  it('un autor vacío muestra «Sin autor» y sin avatar y una fecha inválida no pinta time', () => {
    const view = thread({ comments: [{ id: 1, author: '  ', at: 'ayer', body: 'x' }] })
    expect(view.find('.author').text()).toBe('Sin autor')
    expect(view.findComponent(NebulaAvatar).exists()).toBe(false)
    expect(view.find('time').exists()).toBe(false)
  })

  it('la fecha cambia con la región', () => {
    const mx = thread().find('time').text()
    expect(thread({ region: 'us' }).find('time').text()).not.toBe(mx)
  })

  it('el borrador funciona sin v-model y emite update:modelValue', async () => {
    const view = thread()
    await type(view, 'hola')
    expect(events(view, 'update:modelValue')).toEqual([['hola']])
    expect((area(view).element as HTMLTextAreaElement).value).toBe('hola')
  })

  it('con v-model del padre el borrador sigue a la prop', async () => {
    const view = thread({ modelValue: 'inicial' })
    expect((area(view).element as HTMLTextAreaElement).value).toBe('inicial')
    await view.setProps({ modelValue: 'cambiado' })
    expect((area(view).element as HTMLTextAreaElement).value).toBe('cambiado')
    await view.setProps({ modelValue: undefined })
    expect((area(view).element as HTMLTextAreaElement).value).toBe('')
  })

  it('enviar emite el texto y los ids de adjuntos completados, y no limpia el borrador', async () => {
    const view = thread({
      pendingAttachments: [
        { id: 'f1', name: 'a.pdf', size: 10, status: 'completado' },
        { id: 'f2', name: 'b.pdf', size: 10, status: 'subiendo' },
      ],
    })
    await type(view, '  Hola  ')
    await view.find('.new .actions button').trigger('click')
    expect(events(view, 'submit')).toEqual([['Hola', ['f1']]])
    expect((area(view).element as HTMLTextAreaElement).value).toBe('  Hola  ')
  })

  it('enviar texto en blanco no emite', async () => {
    const view = thread({ pendingAttachments: [{ id: 'f1', name: 'a', size: 1, status: 'completado' }] })
    await view.find('.new .actions button').trigger('click')
    await type(view, '   ')
    await view.find('.new .actions button').trigger('click')
    expect(events(view, 'submit')).toHaveLength(0)
  })

  it('«Responder» abre el campo con foco y fija replyingTo', async () => {
    const view = thread()
    await view.find('[data-reply="3"]').trigger('click')
    expect(events(view, 'update:replyingTo')).toEqual([[3]])
    expect(view.findAll('textarea')).toHaveLength(2)
    expect(document.activeElement).toBe(area(view, 0).element)
    expect(view.find('[data-reply="3"]').attributes('aria-expanded')).toBe('true')
    expect(view.find('[data-reply="1"]').attributes('aria-label')).toBe('Responder a Ana Pérez')
    expect(view.find('[data-reply="1"]').text()).toContain('Responder')
  })

  it('un replyingTo inexistente no abre ningún campo y el externo se sigue', async () => {
    const view = thread({ replyingTo: 99 })
    expect(view.findAll('textarea')).toHaveLength(1)
    await view.setProps({ replyingTo: 2 })
    expect(view.findAll('textarea')).toHaveLength(2)
    await view.setProps({ replyingTo: undefined })
    expect(view.findAll('textarea')).toHaveLength(1)
  })

  it('enviar la respuesta emite reply con el padre y no limpia replyDraft', async () => {
    const view = thread({ replyingTo: 1, replyDraft: '' })
    await type(view, ' Gracias ', 0)
    expect(events(view, 'update:replyDraft')).toEqual([[' Gracias ']])
    await view.find('.reply-form .actions button').trigger('click')
    expect(events(view, 'reply')).toEqual([[1, 'Gracias']])
    expect((area(view, 0).element as HTMLTextAreaElement).value).toBe(' Gracias ')
    await view.setProps({ replyDraft: 'otro' })
    expect((area(view, 0).element as HTMLTextAreaElement).value).toBe('otro')
    await view.setProps({ replyDraft: undefined })
    expect((area(view, 0).element as HTMLTextAreaElement).value).toBe('')
  })

  it('una respuesta en blanco no emite', async () => {
    const view = thread({ replyingTo: 1 })
    await view.find('.reply-form .actions button').trigger('click')
    expect(events(view, 'reply')).toHaveLength(0)
  })

  it('Cancelar y Escape cierran la respuesta y devuelven el foco a «Responder»', async () => {
    const view = thread()
    await view.find('[data-reply="1"]').trigger('click')
    await view.findAll('.reply-form .actions button')[1].trigger('click')
    await flushPromises()
    expect(events(view, 'update:replyingTo').at(-1)).toEqual([undefined])
    expect(view.findAll('textarea')).toHaveLength(1)
    expect(document.activeElement).toBe(view.find('[data-reply="1"]').element)
    await view.find('[data-reply="2"]').trigger('click')
    await area(view, 0).trigger('keydown', { key: 'Escape' })
    await flushPromises()
    expect(view.findAll('textarea')).toHaveLength(1)
    expect(document.activeElement).toBe(view.find('[data-reply="2"]').element)
  })

  it('escribir @ emite la consulta y lista las opciones; Enter inserta el token', async () => {
    const options = [
      { id: 'maria', label: 'María Gil' },
      { id: 'mario', label: 'Mario Paz' },
    ]
    const view = thread({ mentionOptions: options })
    await type(view, 'hola @ma')
    expect(events(view, 'mention-query')).toEqual([['ma']])
    const list = view.find('[role="listbox"]')
    expect(list.exists()).toBe(true)
    expect(list.attributes('aria-label')).toBe('Menciones')
    expect(view.findAll('[role="option"]')).toHaveLength(2)
    expect(area(view).attributes('aria-activedescendant')).toBe(view.findAll('[role="option"]')[0].attributes('id'))
    expect(area(view).attributes('aria-controls')).toBe(list.attributes('id'))
    await area(view).trigger('keydown', { key: 'ArrowDown' })
    expect(view.findAll('[role="option"]')[1].attributes('aria-selected')).toBe('true')
    await area(view).trigger('keydown', { key: 'ArrowDown' })
    await area(view).trigger('keydown', { key: 'ArrowUp' })
    await area(view).trigger('keydown', { key: 'ArrowUp' })
    await area(view).trigger('keydown', { key: 'Enter' })
    await flushPromises()
    expect(events(view, 'update:modelValue').at(-1)).toEqual(['hola @maria '])
    expect(view.find('[role="listbox"]').exists()).toBe(false)
    expect(area(view).attributes('aria-activedescendant')).toBeUndefined()
    const element = area(view).element as HTMLTextAreaElement
    expect(element.selectionStart).toBe(12)
  })

  it('con el clic se elige una opción y Escape cierra la lista sin cerrar la respuesta', async () => {
    const view = thread({ mentionOptions: [{ id: 'maria', label: 'María' }], replyingTo: 1 })
    await type(view, '@m', 0)
    await view.find('[role="option"]').trigger('mousedown')
    await view.find('[role="option"]').trigger('click')
    expect(events(view, 'update:replyDraft').at(-1)).toEqual(['@maria '])
    await type(view, '@m', 0)
    await area(view, 0).trigger('keydown', { key: 'Escape' })
    expect(view.find('[role="listbox"]').exists()).toBe(false)
    expect(view.findAll('textarea')).toHaveLength(2)
  })

  it('con la lista cerrada o vacía Enter es normal y sin arroba no hay consulta', async () => {
    const view = thread({ mentionOptions: [] })
    await type(view, '@x')
    expect(events(view, 'mention-query')).toEqual([['x']])
    expect(view.find('[role="listbox"]').exists()).toBe(false)
    const enter = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })
    area(view).element.dispatchEvent(enter)
    expect(enter.defaultPrevented).toBe(false)
    await type(view, 'sin arroba')
    expect(events(view, 'mention-query')).toHaveLength(1)
  })

  it('al perder el foco la lista se cierra y las teclas sin función se ignoran', async () => {
    const view = thread({ mentionOptions: [{ id: 'a', label: 'A' }] })
    await type(view, '@')
    await area(view).trigger('keydown', { key: 'x' })
    expect(view.find('[role="listbox"]').exists()).toBe(true)
    await area(view).trigger('focusout', { relatedTarget: document.body })
    expect(view.find('[role="listbox"]').exists()).toBe(false)
    await area(view).trigger('keydown', { key: 'Escape' })
    expect(events(view, 'update:replyingTo')).toHaveLength(0)
  })

  it('los adjuntos están activos por defecto: attach por archivo y los eventos se reemiten', async () => {
    const view = thread({ pendingAttachments: [{ id: 'f1', name: 'a.pdf', size: 2048, status: 'fallido' }] })
    const upload = view.findComponent(NebulaFileUpload)
    expect(upload.exists()).toBe(true)
    const a = new File(['a'], 'a.txt')
    const b = new File(['b'], 'b.txt')
    upload.vm.$emit('select', [a, b])
    upload.vm.$emit('remove', 'f1')
    upload.vm.$emit('retry', 'f1')
    upload.vm.$emit('cancel', 'f1')
    expect(events(view, 'attach')).toEqual([[a], [b]])
    expect(events(view, 'remove-attachment')).toEqual([['f1']])
    expect(events(view, 'retry-attachment')).toEqual([['f1']])
    expect(events(view, 'cancel-attachment')).toEqual([['f1']])
    expect(view.findAll('.fu-row')).toHaveLength(1)
    await view.setProps({ pendingAttachments: [] })
    expect(view.findAll('.fu-row')).toHaveLength(0)
  })

  it('con attachments en false no hay selector ni listas', () => {
    const view = thread({ attachments: false, comments: [{ id: 1, author: 'A', at: AT, body: 'x', attachments: [{ id: 1, name: 'a.pdf', size: 10 }] }] })
    expect(view.findComponent(NebulaFileUpload).exists()).toBe(false)
    expect(view.find('input[type="file"]').exists()).toBe(false)
    expect(view.find('.files').exists()).toBe(false)
  })

  it('los adjuntos publicados se listan en solo lectura con tamaño regional, sin hueco si falta', () => {
    const view = thread({
      comments: [
        {
          id: 1,
          author: 'A',
          at: AT,
          body: 'x',
          attachments: [{ id: 1, name: 'informe.pdf', size: 2048 }, { id: 2, name: 'nota.txt' }, null, { id: 3, name: 'raro', size: Number.NaN }],
        },
      ],
    })
    const files = view.findAll('.file')
    expect(files.map((file) => file.find('.file-name').text())).toEqual(['informe.pdf', 'nota.txt', 'raro'])
    expect(files[0].find('.file-size').text()).toBe('2 kB')
    expect(files[1].find('.file-size').exists()).toBe(false)
    expect(files[2].find('.file-size').exists()).toBe(false)
    expect(view.find('.files').element.querySelector('a, button')).toBeNull()
  })

  it('anuncia solo los comentarios nuevos y no la carga inicial', async () => {
    const view = thread()
    expect(view.find('[aria-live]').text()).toBe('')
    await view.setProps({ comments: [...comments, { id: 4, author: 'Paulo', at: AT, body: 'nuevo' }] })
    await flushPromises()
    expect(view.find('[aria-live]').text()).toBe('Nuevo comentario de Paulo')
    await view.setProps({ comments: [...comments.slice(1)] })
    await flushPromises()
    expect(view.find('[aria-live]').text()).toBe('')
    await view.setProps({ comments: [...comments, { id: 5, author: '', at: AT, body: 'x' }] })
    await flushPromises()
    expect(view.find('[aria-live]').text()).toBe('Nuevo comentario de Sin autor')
  })

  it('un doble clic en Enviar emite una sola vez y vuelve a emitir cuando el padre cambia el borrador', async () => {
    const view = thread({ modelValue: '' })
    await type(view, 'Hola')
    await view.find('.new .actions button').trigger('click')
    await view.find('.new .actions button').trigger('click')
    expect(events(view, 'submit')).toHaveLength(1)
    await view.setProps({ modelValue: 'Hola' })
    await view.setProps({ modelValue: '' })
    await type(view, 'Hola')
    await view.find('.new .actions button').trigger('click')
    expect(events(view, 'submit')).toHaveLength(2)
  })

  it('un texto distinto sí se emite tras uno enviado', async () => {
    const view = thread()
    await type(view, 'Uno')
    await view.find('.new .actions button').trigger('click')
    await type(view, 'Dos')
    await view.find('.new .actions button').trigger('click')
    expect(events(view, 'submit').map((call) => call[0])).toEqual(['Uno', 'Dos'])
  })

  it('un doble clic en Enviar respuesta emite reply una sola vez', async () => {
    const view = thread({ replyingTo: 1 })
    await type(view, 'Gracias', 0)
    await view.find('.reply-form .actions button').trigger('click')
    await view.find('.reply-form .actions button').trigger('click')
    expect(events(view, 'reply')).toHaveLength(1)
    await view.setProps({ replyDraft: 'Gracias' })
    await view.setProps({ replyDraft: '' })
    await type(view, 'Gracias', 0)
    await view.find('.reply-form .actions button').trigger('click')
    expect(events(view, 'reply')).toHaveLength(2)
  })

  it('Ctrl+Enter o Cmd+Enter en el compositor envía y Enter solo no', async () => {
    const view = thread()
    await type(view, 'Hola')
    await area(view).trigger('keydown', { key: 'Enter' })
    expect(events(view, 'submit')).toHaveLength(0)
    await area(view).trigger('keydown', { key: 'Enter', ctrlKey: true })
    expect(events(view, 'submit')).toEqual([['Hola', []]])
    await type(view, 'Otra')
    await area(view).trigger('keydown', { key: 'Enter', metaKey: true })
    expect(events(view, 'submit')).toHaveLength(2)
  })

  it('Ctrl+Enter en la respuesta emite reply', async () => {
    const view = thread({ replyingTo: 1 })
    await type(view, 'Listo', 0)
    await area(view, 0).trigger('keydown', { key: 'Enter', ctrlKey: true })
    expect(events(view, 'reply')).toEqual([[1, 'Listo']])
  })

  it('maxLength recorta el texto y muestra el contador; sin la prop no hay contador', async () => {
    const view = thread({ maxLength: 5 })
    await type(view, 'abcdefghij')
    expect(events(view, 'update:modelValue').at(-1)).toEqual(['abcde'])
    expect(view.find('.ta-count').text()).toContain('5')
    expect(thread().find('.ta-count').exists()).toBe(false)
    const reply = thread({ maxLength: 3, replyingTo: 1 })
    expect(reply.findAll('.ta-count')).toHaveLength(2)
  })

  it('los textos salen del diccionario en inglés', async () => {
    setLocale('en')
    const view = thread({ replyingTo: 1 })
    expect(view.find('section').attributes('aria-label')).toBe('Comments')
    expect(view.find('[data-reply="1"]').text()).toContain('Reply')
    expect(view.findAll('.actions button').map((button) => button.text())).toEqual(['Send reply', 'Cancel', 'Send'])
    expect(view.text()).toContain('Reply to Ana Pérez')
  })

  it('los botones de solo icono o con texto tienen nombre accesible y se exporta', () => {
    const view = thread()
    for (const button of view.findAll('button')) expect((button.attributes('aria-label') ?? button.text()).trim()).not.toBe('')
    expect(Exported).toBe(NebulaCommentThread)
  })
})
