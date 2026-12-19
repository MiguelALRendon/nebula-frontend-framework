import type { RichTextEditorOptions } from '../../src/utils/richTextTypes'

type Handler = () => void

export class FakeEditor {
  static instances: FakeEditor[] = []
  static reset(): void {
    FakeEditor.instances = []
  }

  options: RichTextEditorOptions
  handlers = new Map<string, Handler[]>()
  calls: string[] = []
  active = new Set<string>()
  linkHref: string | undefined
  canUndo = false
  canRedo = false
  editable = true
  destroyed = false
  html: string
  isEmpty: boolean
  setContentCalls: Array<[string, { emitUpdate?: boolean } | undefined]> = []

  constructor(options: RichTextEditorOptions) {
    this.options = options
    this.html = options.content
    this.isEmpty = options.content === ''
    this.editable = options.editable
    FakeEditor.instances.push(this)
    const dom = document.createElement('div')
    dom.setAttribute('role', options.editorProps.attributes.role)
    dom.setAttribute('aria-label', options.editorProps.attributes['aria-label'])
    options.element.append(dom)
  }

  commands = {
    setContent: (content: string, options?: { emitUpdate?: boolean }): boolean => {
      this.setContentCalls.push([content, options])
      this.html = content
      this.isEmpty = content === ''
      return true
    },
    focus: (): boolean => true,
  }

  on(event: string, handler: Handler): void {
    this.handlers.set(event, [...(this.handlers.get(event) ?? []), handler])
  }

  fire(event: string): void {
    for (const handler of this.handlers.get(event) ?? []) handler()
  }

  type(html: string): void {
    this.html = html
    this.isEmpty = html === '' || html === '<p></p>'
    this.fire('update')
    this.fire('transaction')
  }

  getHTML(): string {
    return this.html
  }

  isActive(name: string, attributes?: Record<string, unknown>): boolean {
    return this.active.has(attributes ? `${name}:${String(attributes.level)}` : name)
  }

  getAttributes(name: string): Record<string, unknown> {
    return name === 'link' && this.linkHref ? { href: this.linkHref } : {}
  }

  can(): { undo: () => boolean; redo: () => boolean } {
    return { undo: () => this.canUndo, redo: () => this.canRedo }
  }

  chain(): unknown {
    const proxy: unknown = new Proxy(
      {},
      {
        get: (_target, key: string) => {
          if (key === 'run') return () => (this.calls.push('run'), true)
          return (...args: unknown[]) => (this.calls.push(args.length > 0 ? `${key}:${JSON.stringify(args[0])}` : key), proxy)
        },
      },
    )
    return proxy
  }

  setEditable(editable: boolean): void {
    this.editable = editable
  }

  destroy(): void {
    this.destroyed = true
  }
}

export const fakeStarterKit = {
  configured: [] as Array<Record<string, unknown>>,
  configure(options: Record<string, unknown>): unknown {
    fakeStarterKit.configured.push(options)
    return { configured: options }
  },
}

export const fakeLibrary = {
  Editor: FakeEditor,
  StarterKit: fakeStarterKit,
  clearHistory: (editor: FakeEditor): void => {
    editor.calls.push('clearHistory')
  },
}
