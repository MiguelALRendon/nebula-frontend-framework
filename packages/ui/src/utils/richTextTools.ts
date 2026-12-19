import type { IconName } from '../icons/index'
import type { RichTextChain, RichTextEditorInstance, RichTextTool } from './richTextTypes'

export interface ToolDefinition {
  icon: IconName
  active?: (editor: RichTextEditorInstance) => boolean
  run?: (chain: RichTextChain) => RichTextChain
  enabled?: (editor: RichTextEditorInstance) => boolean
}

export const TOOL_DEFINITIONS: Record<RichTextTool, ToolDefinition> = {
  bold: { icon: 'bold', active: (editor) => editor.isActive('bold'), run: (chain) => chain.toggleBold() },
  italic: { icon: 'italic', active: (editor) => editor.isActive('italic'), run: (chain) => chain.toggleItalic() },
  underline: { icon: 'underline', active: (editor) => editor.isActive('underline'), run: (chain) => chain.toggleUnderline() },
  h2: { icon: 'heading-2', active: (editor) => editor.isActive('heading', { level: 2 }), run: (chain) => chain.toggleHeading({ level: 2 }) },
  h3: { icon: 'heading-3', active: (editor) => editor.isActive('heading', { level: 3 }), run: (chain) => chain.toggleHeading({ level: 3 }) },
  bulletList: { icon: 'list', active: (editor) => editor.isActive('bulletList'), run: (chain) => chain.toggleBulletList() },
  orderedList: { icon: 'list-ordered', active: (editor) => editor.isActive('orderedList'), run: (chain) => chain.toggleOrderedList() },
  link: { icon: 'link', active: (editor) => editor.isActive('link') },
  undo: { icon: 'undo', run: (chain) => chain.undo(), enabled: (editor) => editor.can().undo() },
  redo: { icon: 'redo', run: (chain) => chain.redo(), enabled: (editor) => editor.can().redo() },
}
