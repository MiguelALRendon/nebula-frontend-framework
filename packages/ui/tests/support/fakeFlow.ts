import { defineComponent, h, type PropType } from 'vue'

interface FakeNode {
  id: string
  label: string
  class?: string
  ariaLabel?: string
  position: { x: number; y: number }
}

export const fakeInstance = {
  fitView: (_options?: unknown): void => undefined,
  zoomIn: (_options?: unknown): void => undefined,
  zoomOut: (_options?: unknown): void => undefined,
}

export const FakeVueFlow = defineComponent({
  name: 'FakeVueFlow',
  props: {
    nodes: { type: Array as PropType<FakeNode[]>, default: () => [] },
    edges: { type: Array as PropType<Array<{ id: string; source: string; target: string; ariaLabel?: string }>>, default: () => [] },
    nodesDraggable: Boolean,
    nodesConnectable: Boolean,
  },
  emits: ['pane-ready', 'node-click', 'node-drag-stop', 'connect'],
  setup(props, { emit }) {
    return () =>
      h('div', { class: 'vue-flow' }, [
        ...props.nodes.map((node) =>
          h(
            'div',
            {
              class: ['vue-flow__node', node.class],
              'data-id': node.id,
              tabindex: 0,
              'aria-label': node.ariaLabel,
              onClick: () => emit('node-click', { node }),
            },
            node.label,
          ),
        ),
        ...props.edges.map((edge) => h('span', { class: 'vue-flow__edge', 'data-id': edge.id, 'aria-label': edge.ariaLabel })),
        h('button', { class: 'ready', onClick: () => emit('pane-ready', fakeInstance) }),
      ])
  },
})

export const fakeFlowLibrary = { VueFlow: FakeVueFlow }
