export type RichTextTool = 'bold' | 'italic' | 'underline' | 'h2' | 'h3' | 'bulletList' | 'orderedList' | 'link' | 'undo' | 'redo'

export type RichTextErrorReason = 'invalid-link' | 'load-failed'

export const RICH_TEXT_TOOLS: readonly RichTextTool[] = ['bold', 'italic', 'underline', 'h2', 'h3', 'bulletList', 'orderedList', 'link', 'undo', 'redo']

export interface RichTextChain {
  focus: () => RichTextChain
  toggleBold: () => RichTextChain
  toggleItalic: () => RichTextChain
  toggleUnderline: () => RichTextChain
  toggleHeading: (attributes: { level: number }) => RichTextChain
  toggleBulletList: () => RichTextChain
  toggleOrderedList: () => RichTextChain
  extendMarkRange: (name: string) => RichTextChain
  setLink: (attributes: { href: string }) => RichTextChain
  unsetLink: () => RichTextChain
  undo: () => RichTextChain
  redo: () => RichTextChain
  run: () => boolean
}

export interface RichTextEditorInstance {
  isEmpty: boolean
  getHTML: () => string
  isActive: (name: string, attributes?: Record<string, unknown>) => boolean
  getAttributes: (name: string) => Record<string, unknown>
  can: () => { undo: () => boolean; redo: () => boolean }
  chain: () => RichTextChain
  commands: { setContent: (content: string, options?: { emitUpdate?: boolean }) => boolean; focus: () => boolean }
  setEditable: (editable: boolean) => void
  on: (event: 'create' | 'update' | 'transaction' | 'selectionUpdate', handler: () => void) => void
  destroy: () => void
}

export interface RichTextEditorOptions {
  element: HTMLElement
  content: string
  editable: boolean
  extensions: unknown[]
  editorProps: {
    attributes: Record<string, string>
    transformPastedHTML: (html: string) => string
    transformPastedText?: (text: string) => string
  }
}

export interface RichTextLibrary {
  Editor: new (options: RichTextEditorOptions) => RichTextEditorInstance
  StarterKit: { configure: (options: Record<string, unknown>) => unknown }
  clearHistory: (editor: RichTextEditorInstance) => void
}
