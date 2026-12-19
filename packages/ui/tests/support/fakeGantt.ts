import type { EngineOptions, EngineTask, GanttEngine } from '../../src/utils/ganttTypes'

const SVG_NS = 'http://www.w3.org/2000/svg'
const ROW = 40
const WIDTH = 100
const HEIGHT = 30

export class FakeGantt implements GanttEngine {
  static instances: FakeGantt[] = []
  static reset(): void {
    FakeGantt.instances = []
  }

  $container: HTMLElement
  $svg: SVGSVGElement
  tasks: EngineTask[]
  options: Partial<EngineOptions>
  calls: string[] = []

  constructor(host: HTMLElement, tasks: EngineTask[], options: Partial<EngineOptions>) {
    this.$container = document.createElement('div')
    this.$container.className = 'gantt-container'
    this.$svg = document.createElementNS(SVG_NS, 'svg')
    this.$container.append(this.$svg)
    host.append(this.$container)
    this.tasks = tasks
    this.options = options
    this.calls.push('new')
    FakeGantt.instances.push(this)
    this.render()
  }

  private render(): void {
    this.$svg.replaceChildren()
    this.$container.querySelectorAll('.extras, .popup-wrapper').forEach((node) => node.remove())
    this.tasks.forEach((task, index) => {
      const wrapper = document.createElementNS(SVG_NS, 'g')
      wrapper.setAttribute('class', 'bar-wrapper')
      wrapper.setAttribute('data-id', task.id)
      const bar = document.createElementNS(SVG_NS, 'rect')
      bar.setAttribute('class', 'bar')
      bar.setAttribute('x', String(index * 10))
      bar.setAttribute('y', String(index * ROW))
      bar.setAttribute('width', String(task.id === 't0' && this.options.view_mode === 'Month' ? 4 : WIDTH))
      bar.setAttribute('height', String(HEIGHT))
      const animation = document.createElementNS(SVG_NS, 'animate')
      bar.append(animation)
      wrapper.append(bar)
      this.$svg.append(wrapper)
    })
    const extras = document.createElement('div')
    extras.className = 'extras'
    this.$container.append(extras)
  }

  refresh(tasks: EngineTask[]): void {
    this.tasks = tasks
    this.calls.push('refresh')
    this.render()
  }

  update_options(options: Partial<EngineOptions>): void {
    this.options = { ...this.options, ...options }
    this.calls.push('update_options')
    this.render()
  }

  change_view_mode(name: string): void {
    this.options = { ...this.options, view_mode: name }
    this.calls.push(`mode:${name}`)
    this.render()
  }

  changeDates(key: string, start: Date, end: Date): void {
    const task = this.tasks.find((entry) => entry.id === key) as EngineTask
    this.options.on_date_change?.(task, start, end)
  }

  click(key: string): void {
    this.options.on_click?.(this.tasks.find((entry) => entry.id === key) as EngineTask)
  }
}
