import type { Editor } from '@tiptap/vue-3'
import type { RichTextEditorInstance, RichTextLibrary } from '../richTextTypes'

export const richTextLoader = {
  load: async (): Promise<RichTextLibrary> => {
    const [core, kit, state] = await Promise.all([import('@tiptap/vue-3'), import('@tiptap/starter-kit'), import('@tiptap/pm/state')])
    const clearHistory = (instance: RichTextEditorInstance): void => {
      const { view } = instance as unknown as Editor
      view.updateState(state.EditorState.create({ doc: view.state.doc, plugins: view.state.plugins }))
    }
    return { Editor: core.Editor, StarterKit: kit.default, clearHistory } as unknown as RichTextLibrary
  },
}
