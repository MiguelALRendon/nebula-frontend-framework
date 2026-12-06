const { GlobalRegistrator } = require('@happy-dom/global-registrator')
GlobalRegistrator.register({ url: 'http://localhost/' })
const fs = require('node:fs')
const { parse, compileScript, registerTS } = require('vue/compiler-sfc')
const { transformSync } = require('esbuild')
registerTS(() => require('typescript'))
require.extensions['.vue'] = (module, filename) => {
  const { descriptor, errors } = parse(fs.readFileSync(filename, 'utf8'), { filename })
  if (errors.length) throw errors[0]
  const script = compileScript(descriptor, { id: filename, inlineTemplate: true })
  const { code } = transformSync(script.content, { loader: 'ts', format: 'cjs', target: 'node22', sourcefile: filename })
  module._compile(code, filename)
}
