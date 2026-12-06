import { declareValuePlugin, PluginKind } from '@stryker-mutator/api/plugin'

const macros = ['withDefaults', 'defineProps', 'defineEmits', 'defineExpose', 'defineSlots', 'defineModel', 'defineOptions']
const isMacro = (node) => node?.type === 'CallExpression' && macros.includes(node.callee.name)

export const strykerPlugins = [
  declareValuePlugin(PluginKind.Ignore, 'vue-macros', {
    shouldIgnore(path) {
      if (isMacro(path.node) || (path.node.type === 'ExpressionStatement' && isMacro(path.node.expression))) return 'macro de compilador de Vue'
    },
  }),
]
