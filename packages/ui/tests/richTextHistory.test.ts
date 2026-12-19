import { describe, expect, it } from 'vitest'
import { richTextLoader } from '../src/utils/lazy/richText'

describe('historial del editor real', () => {
  it('clearHistory impide deshacer a traves de un documento externo', async () => {
    const { Editor, StarterKit, clearHistory } = await richTextLoader.load()
    const element = document.createElement('div')
    document.body.append(element)
    const editor = new Editor({
      element,
      content: '<p>a</p>',
      editable: true,
      extensions: [StarterKit.configure({})],
      editorProps: { attributes: {}, transformPastedHTML: (html) => html },
    })
    editor.commands.insertContent('x')
    expect(editor.can().undo()).toBe(true)
    editor.commands.setContent('<p>otro</p>', { emitUpdate: false })
    clearHistory(editor)
    expect(editor.can().undo()).toBe(false)
    expect(editor.getHTML()).toBe('<p>otro</p>')
    editor.commands.insertContent('y')
    expect(editor.can().undo()).toBe(true)
    editor.destroy()
  })
})
