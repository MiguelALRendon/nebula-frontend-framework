import { nextTick } from 'vue'

export class FakeObserver {
  targets: Element[] = []
  disconnected = false
  readonly rootMargin: string

  constructor(
    private readonly notify: (entries: { target: Element; isIntersecting: boolean }[]) => void,
    options: { rootMargin: string },
  ) {
    this.rootMargin = options.rootMargin
  }

  observe(target: Element): void {
    this.targets.push(target)
  }

  disconnect(): void {
    this.disconnected = true
  }

  async show(changes: Record<string, boolean>): Promise<void> {
    this.notify(Object.entries(changes).map(([id, isIntersecting]) => ({ target: document.getElementById(id)!, isIntersecting })))
    await nextTick()
  }
}

export function installObserver(stub: (name: string, value: unknown) => void): FakeObserver[] {
  const created: FakeObserver[] = []
  stub(
    'IntersectionObserver',
    class extends FakeObserver {
      constructor(notify: ConstructorParameters<typeof FakeObserver>[0], options: { rootMargin: string }) {
        super(notify, options)
        created.push(this)
      }
    },
  )
  return created
}
